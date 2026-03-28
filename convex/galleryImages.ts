import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// List all gallery images in order, resolving storage URLs
export const list = query({
  args: {},
  handler: async (ctx) => {
    const images = await ctx.db
      .query("galleryImages")
      .withIndex("by_order")
      .take(50);

    const withUrls = await Promise.all(
      images.map(async (img) => {
        const url = await ctx.storage.getUrl(img.storageId);
        return { ...img, url };
      })
    );

    return withUrls;
  },
});

// Generate an upload URL for image files
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// Add a new gallery image after uploading to storage
export const add = mutation({
  args: {
    storageId: v.id("_storage"),
    alt: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Determine the next order value
    const existing = await ctx.db
      .query("galleryImages")
      .withIndex("by_order")
      .order("desc")
      .take(1);
    const nextOrder = existing.length > 0 ? existing[0].order + 1 : 0;

    return await ctx.db.insert("galleryImages", {
      storageId: args.storageId,
      alt: args.alt,
      order: nextOrder,
    });
  },
});

// Delete a gallery image (and its file from storage)
export const remove = mutation({
  args: { id: v.id("galleryImages") },
  handler: async (ctx, args) => {
    const image = await ctx.db.get(args.id);
    if (image) {
      await ctx.storage.delete(image.storageId);
      await ctx.db.delete(args.id);
    }
  },
});

// Update alt text for a gallery image
export const updateAlt = mutation({
  args: {
    id: v.id("galleryImages"),
    alt: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { alt: args.alt });
  },
});

// Reorder gallery images
export const reorder = mutation({
  args: {
    ids: v.array(v.id("galleryImages")),
  },
  handler: async (ctx, args) => {
    for (let i = 0; i < args.ids.length; i++) {
      await ctx.db.patch(args.ids[i], { order: i });
    }
  },
});
