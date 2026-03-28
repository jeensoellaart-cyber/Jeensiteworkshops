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

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("storySections")
      .withIndex("by_order")
      .take(50);
  },
});

export const add = mutation({
  args: {
    text: v.string(),
    fontSize: v.optional(v.string()),
    fontWeight: v.optional(v.string()),
    textAlign: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db
      .query("storySections")
      .withIndex("by_order")
      .order("desc")
      .take(1);
    const nextOrder = existing.length > 0 ? existing[0].order + 1 : 0;
    return await ctx.db.insert("storySections", {
      text: args.text,
      fontSize: args.fontSize,
      fontWeight: args.fontWeight,
      textAlign: args.textAlign,
      order: nextOrder,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("storySections"),
    text: v.string(),
    fontSize: v.optional(v.string()),
    fontWeight: v.optional(v.string()),
    textAlign: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Sectie niet gevonden");
    await ctx.db.replace(args.id, {
      text: args.text,
      fontSize: args.fontSize,
      fontWeight: args.fontWeight,
      textAlign: args.textAlign,
      order: existing.order,
    });
  },
});

export const remove = mutation({
  args: { id: v.id("storySections") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});

export const reorder = mutation({
  args: { ids: v.array(v.id("storySections")) },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    for (let i = 0; i < args.ids.length; i++) {
      await ctx.db.patch(args.ids[i], { order: i });
    }
  },
});
