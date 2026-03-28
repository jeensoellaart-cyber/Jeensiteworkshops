import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Check if the current user is an admin
export const isAdmin = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return false;

    const role = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .take(1);

    return role.length > 0 && role[0].role === "admin";
  },
});

// Get current user info (for navbar avatar)
export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const user = await ctx.db.get(userId);
    if (!user) return null;

    const role = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .take(1);

    return {
      _id: user._id,
      email: user.email ?? null,
      name: user.name ?? null,
      image: user.image ?? null,
      isAdmin: role.length > 0 && role[0].role === "admin",
    };
  },
});

// List all users with their roles (admin only)
export const listAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const callerId = await getAuthUserId(ctx);
    if (!callerId) return [];

    // Verify caller is admin
    const callerRole = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", callerId))
      .take(1);

    if (callerRole.length === 0 || callerRole[0].role !== "admin") {
      return [];
    }

    // Get all users
    const users = await ctx.db.query("users").take(200);

    // Get all roles
    const roles = await ctx.db.query("userRoles").take(200);
    const roleMap = new Map(roles.map((r) => [r.userId.toString(), r.role]));

    return users.map((user) => ({
      _id: user._id,
      email: user.email ?? null,
      name: user.name ?? null,
      role: roleMap.get(user._id.toString()) ?? null,
      _creationTime: user._creationTime,
    }));
  },
});

// Assign a role to a user (for use from Convex dashboard or by existing admins)
export const assignRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if the caller is admin (or if no admins exist yet, allow first assignment)
    const callerId = await getAuthUserId(ctx);

    const existingAdmins = await ctx.db
      .query("userRoles")
      .take(10);

    const hasAdmins = existingAdmins.some((r) => r.role === "admin");

    if (hasAdmins && callerId) {
      const callerRole = await ctx.db
        .query("userRoles")
        .withIndex("by_userId", (q) => q.eq("userId", callerId))
        .take(1);

      if (callerRole.length === 0 || callerRole[0].role !== "admin") {
        throw new Error("Alleen admins kunnen rollen toewijzen");
      }
    }

    // Check if user already has a role
    const existing = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .take(1);

    if (existing.length > 0) {
      await ctx.db.patch(existing[0]._id, { role: args.role });
    } else {
      await ctx.db.insert("userRoles", {
        userId: args.userId,
        role: args.role,
      });
    }
  },
});

// Update current user's profile (name, image)
export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Niet ingelogd");

    const patch: Record<string, unknown> = {};
    if (args.name !== undefined) patch.name = args.name;

    if (args.imageStorageId) {
      const imageUrl = await ctx.storage.getUrl(args.imageStorageId);
      if (imageUrl) {
        patch.image = imageUrl;
      }
    }

    if (Object.keys(patch).length > 0) {
      await ctx.db.patch(userId, patch);
    }
  },
});

// Get current user's full profile for account page
export const getProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const user = await ctx.db.get(userId);
    if (!user) return null;

    return {
      _id: user._id,
      email: user.email ?? null,
      name: user.name ?? null,
      image: user.image ?? null,
    };
  },
});

// Generate upload URL for profile picture
export const generateProfileUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Niet ingelogd");
    return await ctx.storage.generateUploadUrl();
  },
});

// Remove a role from a user (admin only)
export const removeRole = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const callerId = await getAuthUserId(ctx);
    if (!callerId) throw new Error("Niet ingelogd");

    const callerRole = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", callerId))
      .take(1);

    if (callerRole.length === 0 || callerRole[0].role !== "admin") {
      throw new Error("Alleen admins kunnen rollen verwijderen");
    }

    // Don't allow removing own admin role
    if (args.userId === callerId) {
      throw new Error("Je kunt je eigen admin-rol niet verwijderen");
    }

    const existing = await ctx.db
      .query("userRoles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .take(1);

    if (existing.length > 0) {
      await ctx.db.delete(existing[0]._id);
    }
  },
});
