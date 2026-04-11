import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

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

// Merge legacy `category` (string) into `categories` (array) for reads
function resolveCategories(service: any): string[] | undefined {
  if (service.categories && service.categories.length > 0) {
    return service.categories;
  }
  if (service.category) {
    return [service.category];
  }
  return undefined;
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const services = await ctx.db
      .query("services")
      .withIndex("by_order")
      .take(50);

    return await Promise.all(
      services.map(async (service) => {
        let imageUrls: string[] = [];
        if (service.imageStorageIds && service.imageStorageIds.length > 0) {
          const urls = await Promise.all(
            service.imageStorageIds.map((id) => ctx.storage.getUrl(id))
          );
          imageUrls = urls.filter((url): url is string => url !== null);
        }
        return {
          ...service,
          categories: resolveCategories(service),
          imageUrls,
        };
      })
    );
  },
});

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
    return {
      ...service,
      categories: resolveCategories(service),
      imageUrls,
    };
  },
});

export const categories = query({
  args: {},
  handler: async (ctx) => {
    const services = await ctx.db
      .query("services")
      .withIndex("by_order")
      .take(50);
    const cats = new Map<string, number>();
    for (const s of services) {
      const resolved = resolveCategories(s);
      if (resolved) {
        for (const cat of resolved) {
          cats.set(cat, (cats.get(cat) || 0) + 1);
        }
      }
    }
    return Array.from(cats.entries()).map(([name, count]) => ({ name, count }));
  },
});

export const add = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    categories: v.optional(v.array(v.string())),
    duration: v.optional(v.string()),
    price: v.optional(v.number()),
    priceUnit: v.optional(v.string()),
    features: v.optional(v.array(featureValidator)),
    imageStorageIds: v.optional(v.array(v.id("_storage"))),
    targetAudience: v.optional(v.string()),
    location: v.optional(v.string()),
    learningGoals: v.optional(v.array(v.string())),
    customizable: v.optional(v.boolean()),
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

export const update = mutation({
  args: {
    id: v.id("services"),
    title: v.string(),
    description: v.optional(v.string()),
    categories: v.optional(v.array(v.string())),
    duration: v.optional(v.string()),
    price: v.optional(v.number()),
    priceUnit: v.optional(v.string()),
    features: v.optional(v.array(featureValidator)),
    imageStorageIds: v.optional(v.array(v.id("_storage"))),
    targetAudience: v.optional(v.string()),
    location: v.optional(v.string()),
    learningGoals: v.optional(v.array(v.string())),
    customizable: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Dienst niet gevonden");

    // Replace the full document, clearing legacy `category` field
    await ctx.db.replace(args.id, {
      title: args.title,
      description: args.description,
      categories: args.categories,
      duration: args.duration,
      price: args.price,
      priceUnit: args.priceUnit,
      features: args.features,
      imageStorageIds: args.imageStorageIds,
      targetAudience: args.targetAudience,
      location: args.location,
      learningGoals: args.learningGoals,
      customizable: args.customizable,
      order: existing.order,
    });
  },
});

export const removeImage = mutation({
  args: {
    serviceId: v.id("services"),
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const service = await ctx.db.get(args.serviceId);
    if (!service) throw new Error("Dienst niet gevonden");

    await ctx.storage.delete(args.storageId);

    const newIds = (service.imageStorageIds || []).filter(
      (id) => id !== args.storageId
    );
    await ctx.db.patch(args.serviceId, {
      imageStorageIds: newIds.length > 0 ? newIds : undefined,
    });
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await assertAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const remove = mutation({
  args: { id: v.id("services") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});

export const reorder = mutation({
  args: { ids: v.array(v.id("services")) },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    for (let i = 0; i < args.ids.length; i++) {
      await ctx.db.patch(args.ids[i], { order: i });
    }
  },
});
