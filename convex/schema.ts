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
    // Contact & business info (displayed on website)
    phone: v.optional(v.string()), // phone number
    whatsappNumber: v.optional(v.string()), // WhatsApp number (with country code)
    contactEmailDisplay: v.optional(v.string()), // public display email
    kvkNumber: v.optional(v.string()), // KvK (Chamber of Commerce) number
    businessAddress: v.optional(v.string()), // office/business address
    // Terms & Privacy content
    termsContent: v.optional(v.string()),
    privacyContent: v.optional(v.string()),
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
          duration: v.optional(v.string()), // e.g. "90 min", "2 uur"
        })
      )
    ),
    imageStorageIds: v.optional(v.array(v.id("_storage"))), // uploaded images
    order: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_category", ["category"]),

  // Reviews for services (public submission, admin approval)
  reviews: defineTable({
    serviceId: v.id("services"),
    name: v.string(), // reviewer name
    email: v.optional(v.string()), // reviewer email (optional, not displayed)
    rating: v.number(), // 1-5 stars
    text: v.string(), // review text
    approved: v.boolean(), // must be approved by admin before shown
  })
    .index("by_serviceId", ["serviceId"])
    .index("by_approved", ["approved"])
    .index("by_serviceId_and_approved", ["serviceId", "approved"]),

  // Ervaringen / Work experiences (CV-style)
  ervaringen: defineTable({
    title: v.string(), // project name or title
    organization: v.string(), // school, company, organization name
    description: v.optional(v.string()), // description of the work/project
    date: v.optional(v.string()), // e.g. "Maart 2024", "Sep 2023 - Jan 2024"
    imageStorageId: v.optional(v.id("_storage")), // optional photo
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
