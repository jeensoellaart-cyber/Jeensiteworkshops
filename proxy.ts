import { convexAuthNextjsMiddleware } from "@convex-dev/auth/nextjs/server";

// Middleware only handles Convex auth token management.
// The homepage is fully public.
// The dashboard handles its own auth check client-side.
export default convexAuthNextjsMiddleware();

export const config = {
  // The following matcher runs middleware on all routes
  // except static assets.
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
