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

  const visible = images.slice(0, 6);
  const hasMore = images.length > 6;

  return (
    <section className="pt-6 pb-20 px-6 bg-gradient-to-b from-background to-brand-warm/40">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {visible.map((image) => (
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

        {hasMore && (
          <div className="mt-10 text-center">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
            >
              Meer bekijken
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
