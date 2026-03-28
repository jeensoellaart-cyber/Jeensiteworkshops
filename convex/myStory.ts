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

// Get the story text (single document)
export const get = query({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("myStory").take(1);
    if (docs.length === 0) return null;
    return docs[0];
  },
});

// Create or update the story text
export const upsert = mutation({
  args: { text: v.string() },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db.query("myStory").take(1);
    if (existing.length === 0) {
      await ctx.db.insert("myStory", { text: args.text });
    } else {
      await ctx.db.patch(existing[0]._id, { text: args.text });
    }
  },
});
