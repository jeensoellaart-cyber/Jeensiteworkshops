import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,

  // Role-based access control
  userRoles: defineTable({
    userId: v.id("users"),
    role: v.string(), // "admin"
  }).index("by_userId", ["userId"]),

  // Single document for global site settings
  siteSettings: defineTable({
    heroVideoUrl: v.optional(v.string()),
    heroVideoStorageId: v.optional(v.id("_storage")),
    siteName: v.optional(v.string()), // e.g. "Jane Sulaert"
    logoStorageId: v.optional(v.id("_storage")), // uploaded logo image
    ownerEmail: v.optional(v.string()), // email for contact notifications
  }),

  // Social media links (managed from dashboard)
  socialLinks: defineTable({
    platform: v.string(),
    url: v.string(),
    order: v.number(),
  }).index("by_order", ["order"]),

  // Contact form messages
  contactMessages: defineTable({
    name: v.string(),
    email: v.string(),
    message: v.string(),
    service: v.optional(v.string()), // optional: which service they're inquiring about
  }),

  // Gallery images (uploaded via Convex storage)
  galleryImages: defineTable({
    storageId: v.id("_storage"),
    alt: v.optional(v.string()),
    order: v.number(),
  }).index("by_order", ["order"]),

  // Service categories (dynamic, managed from dashboard)
  serviceCategories: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    order: v.number(),
  }).index("by_order", ["order"]),

  // Services / "Mijn Aanbod" (managed from dashboard)
  services: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    category: v.optional(v.string()), // references serviceCategories.name
    duration: v.optional(v.string()),
    price: v.optional(v.number()),
    priceUnit: v.optional(v.string()),
    features: v.optional(
      v.array(
        v.object({
          title: v.string(),
          description: v.string(),
        })
      )
    ),
    imageStorageIds: v.optional(v.array(v.id("_storage"))), // uploaded images
    order: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_category", ["category"]),

  // Ervaringen / Testimonials
  ervaringen: defineTable({
    name: v.string(), // person name
    role: v.optional(v.string()), // e.g. "Leerkracht basisschool De Vlinder"
    text: v.string(), // testimonial text
    rating: v.optional(v.number()), // 1-5 stars
    order: v.number(),
  }).index("by_order", ["order"]),

  // "Mijn Verhaal" — single document with editable story text (legacy)
  myStory: defineTable({
    text: v.string(),
  }),

  // "Mijn Verhaal" — multi-section with per-section styling
  storySections: defineTable({
    text: v.string(),
    fontSize: v.optional(v.string()), // "sm" | "base" | "lg" | "xl" | "2xl"
    fontWeight: v.optional(v.string()), // "normal" | "medium" | "semibold" | "bold" | "extrabold"
    textAlign: v.optional(v.string()), // "left" | "center" | "right"
    order: v.number(),
  }).index("by_order", ["order"]),

  // "Mijn Pilaren" — values/pillars (name + description)
  pillars: defineTable({
    name: v.string(),
    description: v.string(),
    order: v.number(),
  }).index("by_order", ["order"]),
});
