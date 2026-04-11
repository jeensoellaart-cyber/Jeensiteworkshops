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

// List approved reviews for a specific service (public)
export const listByService = query({
  args: { serviceId: v.id("services") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_serviceId_and_approved", (q: any) =>
        q.eq("serviceId", args.serviceId).eq("approved", true)
      )
      .take(100);
  },
});

// List all reviews (admin only) — includes pending and approved
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await assertAdmin(ctx);
    const reviews = await ctx.db.query("reviews").take(200);
    // Resolve service titles
    return await Promise.all(
      reviews.map(async (review) => {
        const service = await ctx.db.get(review.serviceId);
        return {
          ...review,
          serviceTitle: service?.title ?? "Onbekend",
        };
      })
    );
  },
});

// Count pending (unapproved) reviews (admin only)
export const pendingCount = query({
  args: {},
  handler: async (ctx) => {
    await assertAdmin(ctx);
    const pending = await ctx.db
      .query("reviews")
      .withIndex("by_approved", (q: any) => q.eq("approved", false))
      .take(200);
    return pending.length;
  },
});

// Submit a review (auth required)
export const submit = mutation({
  args: {
    serviceId: v.id("services"),
    schoolName: v.optional(v.string()),
    name: v.string(),
    rating: v.number(),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    // Require authentication
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Je moet ingelogd zijn om een review te schrijven");

    // Validate rating 1-5
    if (args.rating < 1 || args.rating > 5) {
      throw new Error("Beoordeling moet tussen 1 en 5 zijn");
    }
    // Verify service exists
    const service = await ctx.db.get(args.serviceId);
    if (!service) throw new Error("Dienst niet gevonden");

    return await ctx.db.insert("reviews", {
      serviceId: args.serviceId,
      userId,
      schoolName: args.schoolName?.trim() || undefined,
      name: args.name.trim(),
      rating: args.rating,
      text: args.text.trim(),
      approved: false, // always starts as pending
    });
  },
});

// Approve a review (admin only)
export const approve = mutation({
  args: { id: v.id("reviews") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const review = await ctx.db.get(args.id);
    if (!review) throw new Error("Review niet gevonden");
    await ctx.db.patch(args.id, { approved: true });
  },
});

// Get average ratings and review counts for all services (public)
export const stats = query({
  args: {},
  handler: async (ctx) => {
    const approved = await ctx.db
      .query("reviews")
      .withIndex("by_approved", (q: any) => q.eq("approved", true))
      .take(500);

    // Group by serviceId
    const statsMap: Record<string, { total: number; count: number }> = {};
    for (const review of approved) {
      const key = review.serviceId;
      if (!statsMap[key]) statsMap[key] = { total: 0, count: 0 };
      statsMap[key].total += review.rating;
      statsMap[key].count += 1;
    }

    return Object.entries(statsMap).map(([serviceId, { total, count }]) => ({
      serviceId,
      avgRating: Math.round((total / count) * 10) / 10,
      count,
    }));
  },
});

// Reject / remove a review (admin only)
export const remove = mutation({
  args: { id: v.id("reviews") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});
