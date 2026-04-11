"use client";

import Link from "next/link";
import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight } from "lucide-react";

export function PhotoGallery({
  preloadedGalleryImages,
}: {
  preloadedGalleryImages: Preloaded<typeof api.galleryImages.list>;
}) {
  const images = usePreloadedQuery(preloadedGalleryImages);

  if (!images || images.length === 0) return null;

  // 4 on mobile, 6 on desktop
  const mobileVisible = images.slice(0, 4);
  const desktopVisible = images.slice(0, 6);

  return (
    <section className="pt-4 pb-8 md:pb-16 px-4 md:px-6 bg-gradient-to-b from-background to-brand-warm/40">
      <div className="max-w-6xl mx-auto">
        {/* Mobile: 2x2 grid, max 4 images */}
        <div className="grid grid-cols-2 gap-3 md:hidden">
          {mobileVisible.map((image) => (
            <div
              key={image._id}
              className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-muted shadow-lg ring-1 ring-border"
            >
              {image.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image.url}
                  alt={image.alt || "Foto"}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          ))}
        </div>

        {/* Desktop: all 6 in one row */}
        <div className="hidden md:grid md:grid-cols-6 gap-3">
          {desktopVisible.map((image) => (
            <div
              key={image._id}
              className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-muted shadow-lg ring-1 ring-border"
            >
              {image.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image.url}
                  alt={image.alt || "Foto"}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          ))}
        </div>

        {/* Always show the button to go to gallery */}
        <div className="mt-10 text-center">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
          >
            Bekijk alles
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
