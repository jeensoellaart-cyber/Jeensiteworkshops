"use client";

import Link from "next/link";
import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowLeft } from "lucide-react";

export function GalleryPage({
  preloadedGalleryImages,
}: {
  preloadedGalleryImages: Preloaded<typeof api.galleryImages.list>;
}) {
  const images = usePreloadedQuery(preloadedGalleryImages);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Terug naar home
        </Link>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-foreground">
          Galerij
        </h1>
        <div className="flex items-center gap-2 mt-4">
          <div className="h-1 w-10 bg-primary rounded-full" />
          <div className="h-1 w-6 bg-brand-gold rounded-full" />
        </div>
        <p className="mt-4 text-muted-foreground text-lg">
          Een overzicht van al onze creatieve momenten.
        </p>
      </div>

      {/* Photo grid */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        {images && images.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image) => (
              <div
                key={image._id}
                className="group relative aspect-square rounded-xl overflow-hidden bg-muted"
              >
                {image.url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image.url}
                    alt={image.alt || "Foto"}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                )}
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-brand-gold/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {image.alt && (
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-white text-sm font-medium">
                      {image.alt}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground">
              Nog geen foto&apos;s beschikbaar.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
