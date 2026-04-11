/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as charities from "../charities.js";
import type * as contactMessages from "../contactMessages.js";
import type * as ervaringen from "../ervaringen.js";
import type * as galleryImages from "../galleryImages.js";
import type * as http from "../http.js";
import type * as myStory from "../myStory.js";
import type * as pillars from "../pillars.js";
import type * as reviews from "../reviews.js";
import type * as sendEmail from "../sendEmail.js";
import type * as serviceCategories from "../serviceCategories.js";
import type * as services from "../services.js";
import type * as siteSettings from "../siteSettings.js";
import type * as socialLinks from "../socialLinks.js";
import type * as storySections from "../storySections.js";
import type * as userRoles from "../userRoles.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  charities: typeof charities;
  contactMessages: typeof contactMessages;
  ervaringen: typeof ervaringen;
  galleryImages: typeof galleryImages;
  http: typeof http;
  myStory: typeof myStory;
  pillars: typeof pillars;
  reviews: typeof reviews;
  sendEmail: typeof sendEmail;
  serviceCategories: typeof serviceCategories;
  services: typeof services;
  siteSettings: typeof siteSettings;
  socialLinks: typeof socialLinks;
  storySections: typeof storySections;
  userRoles: typeof userRoles;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
