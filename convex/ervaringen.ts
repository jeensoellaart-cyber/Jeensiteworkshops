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

// List all ervaringen ordered
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("ervaringen")
      .withIndex("by_order")
      .take(50);
  },
});

// Add a new ervaring
export const add = mutation({
  args: {
    name: v.string(),
    role: v.optional(v.string()),
    text: v.string(),
    rating: v.optional(v.number()),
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

// Update an ervaring
export const update = mutation({
  args: {
    id: v.id("ervaringen"),
    name: v.string(),
    role: v.optional(v.string()),
    text: v.string(),
    rating: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Ervaring niet gevonden");

    await ctx.db.replace(args.id, {
      name: args.name,
      role: args.role,
      text: args.text,
      rating: args.rating,
      order: existing.order,
    });
  },
});

// Remove an ervaring
export const remove = mutation({
  args: { id: v.id("ervaringen") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});

// Seed example ervaringen data (admin only, one-time use)
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    await assertAdmin(ctx);

    // Check if data already exists
    const existing = await ctx.db.query("ervaringen").take(1);
    if (existing.length > 0) {
      throw new Error("Er zijn al ervaringen aanwezig. Verwijder ze eerst als je opnieuw wilt seeden.");
    }

    const examples = [
      {
        name: "Mevrouw De Vries",
        role: "Leerkracht Basisschool De Vlinder",
        text: "Jane weet kinderen op een unieke manier te inspireren. Na haar filmworkshop waren de leerlingen nog weken enthousiast. De manier waarop ze de kinderen begeleidde was professioneel en tegelijkertijd heel toegankelijk.",
        rating: 5,
        order: 0,
      },
      {
        name: "Meneer Janssen",
        role: "Directeur Basisschool Het Kompas",
        text: "De schrijfworkshops van Jane zijn een verrijking voor ons naschools programma. Kinderen die normaal niet graag schrijven, gingen ineens met plezier aan de slag. Haar creativiteit werkt aanstekelijk!",
        rating: 5,
        order: 1,
      },
      {
        name: "Lisa van den Berg",
        role: "Ouder",
        text: "Mijn dochter heeft de 5-daagse filmworkshop gevolgd en kwam elke dag stralend thuis. Ze heeft zoveel geleerd over samenwerken, verhalen vertellen en filmmaken. Een fantastische ervaring!",
        rating: 5,
        order: 2,
      },
      {
        name: "Juf Marieke",
        role: "Groepsleerkracht groep 7",
        text: "Wat een energie brengt Jane mee! De kinderen waren vanaf het eerste moment betrokken. Het eindresultaat – hun eigen korte film – was indrukwekkend. Aanrader voor elke school.",
        rating: 4,
        order: 3,
      },
    ];

    for (const item of examples) {
      await ctx.db.insert("ervaringen", item);
    }
  },
});

// Reorder ervaringen
export const reorder = mutation({
  args: { ids: v.array(v.id("ervaringen")) },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    for (let i = 0; i < args.ids.length; i++) {
      await ctx.db.patch(args.ids[i], { order: i });
    }
  },
});
