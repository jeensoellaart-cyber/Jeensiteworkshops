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

// List all pillars ordered
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("pillars")
      .withIndex("by_order")
      .take(10);
  },
});

// Add a pillar
export const add = mutation({
  args: {
    name: v.string(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db
      .query("pillars")
      .withIndex("by_order")
      .order("desc")
      .take(1);
    const nextOrder = existing.length > 0 ? existing[0].order + 1 : 0;
    return await ctx.db.insert("pillars", {
      ...args,
      order: nextOrder,
    });
  },
});

// Update a pillar
export const update = mutation({
  args: {
    id: v.id("pillars"),
    name: v.string(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

// Remove a pillar
export const remove = mutation({
  args: { id: v.id("pillars") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});
