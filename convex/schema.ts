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
    // Hero section editable text
    heroPillar1: v.optional(v.string()), // e.g. "Plezier" — first big headline word
    heroPillar2: v.optional(v.string()), // e.g. "Zelfexpressie"
    heroPillar3: v.optional(v.string()), // e.g. "& Creëren" — third headline line
    heroPillar1Color: v.optional(v.string()), // primary | gold | foreground | muted | accent
    heroPillar2Color: v.optional(v.string()),
    heroPillar3Color: v.optional(v.string()),
    heroSubtitle: v.optional(v.string()), // e.g. "Ervaren in het begeleiden van naschoolse activiteiten"
    heroText: v.optional(v.string()), // main paragraph text
    heroHighlight: v.optional(v.string()), // highlighted text at end of paragraph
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
    category: v.optional(v.string()), // legacy single category — kept for migration
    categories: v.optional(v.array(v.string())), // multi-select categories
    duration: v.optional(v.string()),
    price: v.optional(v.number()),
    priceUnit: v.optional(v.string()),
    features: v.optional(
      v.array(
        v.object({
          title: v.string(),
          description: v.string(),
          duration: v.optional(v.string()),
        })
      )
    ),
    imageStorageIds: v.optional(v.array(v.id("_storage"))),
    targetAudience: v.optional(v.string()),
    location: v.optional(v.string()),
    learningGoals: v.optional(v.array(v.string())),
    customizable: v.optional(v.boolean()),
    order: v.number(),
  })
    .index("by_order", ["order"]),

  // Reviews for services (auth required, admin approval)
  reviews: defineTable({
    serviceId: v.id("services"),
    userId: v.optional(v.id("users")), // authenticated user who submitted
    schoolName: v.optional(v.string()), // reviewer school name
    name: v.string(), // reviewer name
    email: v.optional(v.string()), // reviewer email (legacy, not displayed)
    rating: v.number(), // 1-5 stars
    text: v.string(), // review text
    approved: v.boolean(), // must be approved by admin before shown
  })
    .index("by_serviceId", ["serviceId"])
    .index("by_approved", ["approved"])
    .index("by_serviceId_and_approved", ["serviceId", "approved"]),

  // Ervaringen / Work experiences (CV-style)
  ervaringen: defineTable({
    title: v.string(),
    organization: v.string(),
    description: v.optional(v.string()),
    date: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    type: v.optional(v.string()), // "project" | "opleiding"
    order: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_type", ["type"]),

  // Charities / Goede doelen
  charities: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    url: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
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
