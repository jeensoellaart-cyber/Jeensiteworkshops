import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// List all social links ordered by their display order
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("socialLinks")
      .withIndex("by_order")
      .order("asc")
      .take(20);
  },
});

// Create a new social link
export const create = mutation({
  args: {
    platform: v.string(),
    url: v.string(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("socialLinks", {
      platform: args.platform,
      url: args.url,
      order: args.order,
    });
  },
});

// Update an existing social link
export const update = mutation({
  args: {
    id: v.id("socialLinks"),
    platform: v.optional(v.string()),
    url: v.optional(v.string()),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    // Only patch defined fields
    const updates: Record<string, string | number> = {};
    if (fields.platform !== undefined) updates.platform = fields.platform;
    if (fields.url !== undefined) updates.url = fields.url;
    if (fields.order !== undefined) updates.order = fields.order;

    await ctx.db.patch(id, updates);
  },
});

// Delete a social link
export const remove = mutation({
  args: {
    id: v.id("socialLinks"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

// Reorder social links
export const reorder = mutation({
  args: { ids: v.array(v.id("socialLinks")) },
  handler: async (ctx, args) => {
    for (let i = 0; i < args.ids.length; i++) {
      await ctx.db.patch(args.ids[i], { order: i });
    }
  },
});
