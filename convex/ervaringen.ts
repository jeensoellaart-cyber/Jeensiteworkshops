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
    const items = await ctx.db
      .query("ervaringen")
      .withIndex("by_order")
      .take(50);

    return await Promise.all(
      items.map(async (item) => {
        let imageUrl: string | null = null;
        if (item.imageStorageId) {
          imageUrl = await ctx.storage.getUrl(item.imageStorageId);
        }
        return { ...item, imageUrl };
      })
    );
  },
});

export const getById = query({
  args: { id: v.id("ervaringen") },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.id);
    if (!item) return null;

    let imageUrl: string | null = null;
    if (item.imageStorageId) {
      imageUrl = await ctx.storage.getUrl(item.imageStorageId);
    }
    return { ...item, imageUrl };
  },
});

export const add = mutation({
  args: {
    title: v.string(),
    organization: v.string(),
    description: v.optional(v.string()),
    date: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db
      .query("ervaringen")
      .withIndex("by_order")
      .order("desc")
      .take(1);
    const nextOrder = existing.length > 0 ? existing[0].order + 1 : 0;
    return await ctx.db.insert("ervaringen", {
      ...args,
      order: nextOrder,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("ervaringen"),
    title: v.string(),
    organization: v.string(),
    description: v.optional(v.string()),
    date: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Ervaring niet gevonden");

    await ctx.db.replace(args.id, {
      title: args.title,
      organization: args.organization,
      description: args.description,
      date: args.date,
      imageStorageId: args.imageStorageId,
      type: args.type,
      order: existing.order,
    });
  },
});

export const remove = mutation({
  args: { id: v.id("ervaringen") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (existing?.imageStorageId) {
      await ctx.storage.delete(existing.imageStorageId);
    }
    await ctx.db.delete(args.id);
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await assertAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const removeImage = mutation({
  args: { id: v.id("ervaringen") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Ervaring niet gevonden");
    if (existing.imageStorageId) {
      await ctx.storage.delete(existing.imageStorageId);
    }
    await ctx.db.patch(args.id, { imageStorageId: undefined });
  },
});

export const reorder = mutation({
  args: { ids: v.array(v.id("ervaringen")) },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    for (let i = 0; i < args.ids.length; i++) {
      await ctx.db.patch(args.ids[i], { order: i });
    }
  },
});
