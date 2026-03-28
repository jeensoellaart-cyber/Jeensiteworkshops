import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { internal } from "./_generated/api";

// List recent contact messages (for dashboard)
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("contactMessages")
      .order("desc")
      .take(50);
  },
});

// Submit a new contact message and schedule an email
export const send = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    message: v.string(),
    service: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Store the message in the database
    const id = await ctx.db.insert("contactMessages", {
      name: args.name,
      email: args.email,
      message: args.message,
      service: args.service,
    });

    // Read owner email from site settings
    const settings = await ctx.db.query("siteSettings").take(1);
    const ownerEmail = settings.length > 0 ? settings[0].ownerEmail : undefined;

    // Schedule the email action
    await ctx.scheduler.runAfter(0, internal.sendEmail.sendContactEmail, {
      name: args.name,
      email: args.email,
      message: args.message,
      service: args.service,
      ownerEmail,
    });

    return id;
  },
});

// Delete a contact message (from dashboard)
export const remove = mutation({
  args: {
    id: v.id("contactMessages"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
