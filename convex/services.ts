import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Helper: assert caller is admin
async function assertAdmin(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Niet ingelogd");
  const role = await ctx.db
    .query("userRoles")
    .withIndex("by_userId", (q: any) => q.eq("userId", userId))
    .take(1);
  if (role.length === 0 || role[0].role !== "admin")
    throw new Error("Geen admin rechten");
}

const featureValidator = v.object({
  title: v.string(),
  description: v.string(),
  duration: v.optional(v.string()),
});

// List all services ordered, resolving image URLs
export const list = query({
  args: {},
  handler: async (ctx) => {
    const services = await ctx.db
      .query("services")
      .withIndex("by_order")
      .take(50);

    // Resolve image URLs for each service
    return await Promise.all(
      services.map(async (service) => {
        let imageUrls: string[] = [];
        if (service.imageStorageIds && service.imageStorageIds.length > 0) {
          const urls = await Promise.all(
            service.imageStorageIds.map((id) => ctx.storage.getUrl(id))
          );
          imageUrls = urls.filter((url): url is string => url !== null);
        }
        return { ...service, imageUrls };
      })
    );
  },
});

// Get a single service by ID (for detail page)
export const getById = query({
  args: { id: v.id("services") },
  handler: async (ctx, args) => {
    const service = await ctx.db.get(args.id);
    if (!service) return null;

    let imageUrls: string[] = [];
    if (service.imageStorageIds && service.imageStorageIds.length > 0) {
      const urls = await Promise.all(
        service.imageStorageIds.map((id) => ctx.storage.getUrl(id))
      );
      imageUrls = urls.filter((url): url is string => url !== null);
    }
    return { ...service, imageUrls };
  },
});

// List distinct categories
export const categories = query({
  args: {},
  handler: async (ctx) => {
    const services = await ctx.db
      .query("services")
      .withIndex("by_order")
      .take(50);
    const cats = new Map<string, number>();
    for (const s of services) {
      if (s.category) {
        cats.set(s.category, (cats.get(s.category) || 0) + 1);
      }
    }
    return Array.from(cats.entries()).map(([name, count]) => ({ name, count }));
  },
});

// Add a new service
export const add = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    duration: v.optional(v.string()),
    price: v.optional(v.number()),
    priceUnit: v.optional(v.string()),
    features: v.optional(v.array(featureValidator)),
    imageStorageIds: v.optional(v.array(v.id("_storage"))),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db
      .query("services")
      .withIndex("by_order")
      .order("desc")
      .take(1);
    const nextOrder = existing.length > 0 ? existing[0].order + 1 : 0;
    return await ctx.db.insert("services", {
      ...args,
      order: nextOrder,
    });
  },
});

// Update a service — uses replace to properly clear optional fields
export const update = mutation({
  args: {
    id: v.id("services"),
    title: v.string(),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    duration: v.optional(v.string()),
    price: v.optional(v.number()),
    priceUnit: v.optional(v.string()),
    features: v.optional(v.array(featureValidator)),
    imageStorageIds: v.optional(v.array(v.id("_storage"))),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Dienst niet gevonden");

    // Build the full replacement document, preserving order
    await ctx.db.replace(args.id, {
      title: args.title,
      description: args.description,
      category: args.category,
      duration: args.duration,
      price: args.price,
      priceUnit: args.priceUnit,
      features: args.features,
      imageStorageIds: args.imageStorageIds,
      order: existing.order,
    });
  },
});

// Remove an image from a service
export const removeImage = mutation({
  args: {
    serviceId: v.id("services"),
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const service = await ctx.db.get(args.serviceId);
    if (!service) throw new Error("Dienst niet gevonden");

    // Delete from storage
    await ctx.storage.delete(args.storageId);

    // Remove from the array
    const newIds = (service.imageStorageIds || []).filter(
      (id) => id !== args.storageId
    );
    await ctx.db.patch(args.serviceId, {
      imageStorageIds: newIds.length > 0 ? newIds : undefined,
    });
  },
});

// Generate upload URL (for service images)
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await assertAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

// Remove a service
export const remove = mutation({
  args: { id: v.id("services") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});

// Reorder services
export const reorder = mutation({
  args: { ids: v.array(v.id("services")) },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    for (let i = 0; i < args.ids.length; i++) {
      await ctx.db.patch(args.ids[i], { order: i });
    }
  },
});
