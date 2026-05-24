import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Get the site settings (returns the first/only document, or null)
export const get = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db.query("siteSettings").take(1);
    if (settings.length === 0) return null;
    const doc = settings[0];

    // If there's a storage ID, resolve the URL
    let heroVideoFileUrl: string | null = null;
    if (doc.heroVideoStorageId) {
      heroVideoFileUrl = await ctx.storage.getUrl(doc.heroVideoStorageId);
    }

    // Resolve logo URL
    let logoUrl: string | null = null;
    if (doc.logoStorageId) {
      logoUrl = await ctx.storage.getUrl(doc.logoStorageId);
    }

    return {
      ...doc,
      heroVideoFileUrl,
      logoUrl,
    };
  },
});

// Create or update site settings
export const upsert = mutation({
  args: {
    heroVideoUrl: v.optional(v.string()),
    heroVideoStorageId: v.optional(v.id("_storage")),
    siteName: v.optional(v.string()),
    logoStorageId: v.optional(v.id("_storage")),
    ownerEmail: v.optional(v.string()),
    phone: v.optional(v.string()),
    whatsappNumber: v.optional(v.string()),
    contactEmailDisplay: v.optional(v.string()),
    kvkNumber: v.optional(v.string()),
    businessAddress: v.optional(v.string()),
    heroPillar1: v.optional(v.string()),
    heroPillar2: v.optional(v.string()),
    heroPillar3: v.optional(v.string()),
    heroPillar1Color: v.optional(v.string()),
    heroPillar2Color: v.optional(v.string()),
    heroPillar3Color: v.optional(v.string()),
    heroSubtitle: v.optional(v.string()),
    heroText: v.optional(v.string()),
    heroHighlight: v.optional(v.string()),
    termsContent: v.optional(v.string()),
    privacyContent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("siteSettings").take(1);

    if (existing.length === 0) {
      await ctx.db.insert("siteSettings", {
        heroVideoUrl: args.heroVideoUrl,
        heroVideoStorageId: args.heroVideoStorageId,
        siteName: args.siteName,
        logoStorageId: args.logoStorageId,
        ownerEmail: args.ownerEmail,
        phone: args.phone,
        whatsappNumber: args.whatsappNumber,
        contactEmailDisplay: args.contactEmailDisplay,
        kvkNumber: args.kvkNumber,
        businessAddress: args.businessAddress,
        heroPillar1: args.heroPillar1,
        heroPillar2: args.heroPillar2,
        heroPillar3: args.heroPillar3,
        heroPillar1Color: args.heroPillar1Color,
        heroPillar2Color: args.heroPillar2Color,
        heroPillar3Color: args.heroPillar3Color,
        heroSubtitle: args.heroSubtitle,
        heroText: args.heroText,
        heroHighlight: args.heroHighlight,
        termsContent: args.termsContent,
        privacyContent: args.privacyContent,
      });
    } else {
      // Only patch fields that are explicitly provided
      const patch: Record<string, unknown> = {};
      if (args.heroVideoUrl !== undefined) patch.heroVideoUrl = args.heroVideoUrl;
      if (args.heroVideoStorageId !== undefined) patch.heroVideoStorageId = args.heroVideoStorageId;
      if (args.siteName !== undefined) patch.siteName = args.siteName;
      if (args.logoStorageId !== undefined) patch.logoStorageId = args.logoStorageId;
      if (args.ownerEmail !== undefined) patch.ownerEmail = args.ownerEmail;
      if (args.phone !== undefined) patch.phone = args.phone;
      if (args.whatsappNumber !== undefined) patch.whatsappNumber = args.whatsappNumber;
      if (args.contactEmailDisplay !== undefined) patch.contactEmailDisplay = args.contactEmailDisplay;
      if (args.kvkNumber !== undefined) patch.kvkNumber = args.kvkNumber;
      if (args.businessAddress !== undefined) patch.businessAddress = args.businessAddress;
      if (args.heroPillar1 !== undefined) patch.heroPillar1 = args.heroPillar1;
      if (args.heroPillar2 !== undefined) patch.heroPillar2 = args.heroPillar2;
      if (args.heroPillar3 !== undefined) patch.heroPillar3 = args.heroPillar3;
      if (args.heroPillar1Color !== undefined) patch.heroPillar1Color = args.heroPillar1Color;
      if (args.heroPillar2Color !== undefined) patch.heroPillar2Color = args.heroPillar2Color;
      if (args.heroPillar3Color !== undefined) patch.heroPillar3Color = args.heroPillar3Color;
      if (args.heroSubtitle !== undefined) patch.heroSubtitle = args.heroSubtitle;
      if (args.heroText !== undefined) patch.heroText = args.heroText;
      if (args.heroHighlight !== undefined) patch.heroHighlight = args.heroHighlight;
      if (args.termsContent !== undefined) patch.termsContent = args.termsContent;
      if (args.privacyContent !== undefined) patch.privacyContent = args.privacyContent;
      if (Object.keys(patch).length > 0) {
        await ctx.db.patch(existing[0]._id, patch);
      }
    }
  },
});

// Remove hero video (clear both URL and uploaded file)
export const removeVideo = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("siteSettings").take(1);
    if (existing.length > 0) {
      if (existing[0].heroVideoStorageId) {
        await ctx.storage.delete(existing[0].heroVideoStorageId);
      }
      await ctx.db.patch(existing[0]._id, {
        heroVideoUrl: undefined,
        heroVideoStorageId: undefined,
      });
    }
  },
});

// Remove logo (set to undefined)
export const removeLogo = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("siteSettings").take(1);
    if (existing.length > 0 && existing[0].logoStorageId) {
      await ctx.storage.delete(existing[0].logoStorageId);
      await ctx.db.patch(existing[0]._id, { logoStorageId: undefined });
    }
  },
});

// Generate an upload URL for video file uploads
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});
