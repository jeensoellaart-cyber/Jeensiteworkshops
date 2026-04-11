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

// List all categories ordered
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("serviceCategories")
      .withIndex("by_order")
      .take(50);
  },
});

// Add a new category
export const add = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db
      .query("serviceCategories")
      .withIndex("by_order")
      .order("desc")
      .take(1);
    const nextOrder = existing.length > 0 ? existing[0].order + 1 : 0;
    return await ctx.db.insert("serviceCategories", {
      name: args.name,
      description: args.description,
      order: nextOrder,
    });
  },
});

// Update a category
export const update = mutation({
  args: {
    id: v.id("serviceCategories"),
    name: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const { id, ...fields } = args;

    // If the name changed, update all services that reference the old name
    const existing = await ctx.db.get(id);
    if (existing && existing.name !== args.name) {
      const services = await ctx.db
        .query("services")
        .withIndex("by_order")
        .take(200);
      for (const service of services) {
        // Handle new multi-category field
        if (service.categories && service.categories.includes(existing.name)) {
          const updated = service.categories.map((c: string) =>
            c === existing.name ? args.name : c
          );
          await ctx.db.patch(service._id, { categories: updated });
        }
        // Handle legacy single category field
        if (service.category === existing.name) {
          await ctx.db.patch(service._id, { category: args.name });
        }
      }
    }

    await ctx.db.patch(id, fields);
  },
});

// Remove a category
export const remove = mutation({
  args: { id: v.id("serviceCategories") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});
