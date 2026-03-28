"use client";

import Link from "next/link";
import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Star, ArrowRight, Quote } from "lucide-react";

export function Ervaringen({
  preloadedErvaringen,
}: {
  preloadedErvaringen: Preloaded<typeof api.ervaringen.list>;
}) {
  const ervaringen = usePreloadedQuery(preloadedErvaringen);

  if (!ervaringen || ervaringen.length === 0) return null;

  // Show first 3 on the homepage
  const visible = ervaringen.slice(0, 3);
  const hasMore = ervaringen.length > 3;

  return (
    <section className="py-24 px-6 bg-gradient-to-b from-background to-brand-warm/30 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-brand-gold/6 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-primary/4 blur-[80px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <h2 className="text-3xl md:text-4xl font-extrabold text-foreground text-center mb-14">
          Ervaringen
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {visible.map((ervaring) => (
            <div
              key={ervaring._id}
              className="group rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 relative"
            >
              {/* Quote icon */}
              <Quote className="h-8 w-8 text-brand-gold/20 absolute top-6 right-6" />

              {/* Stars */}
              {ervaring.rating && (
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: ervaring.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-brand-gold text-brand-gold"
                    />
                  ))}
                </div>
              )}

              {/* Text */}
              <p className="text-muted-foreground leading-relaxed text-sm mb-6 line-clamp-4">
                &ldquo;{ervaring.text}&rdquo;
              </p>

              {/* Author */}
              <div className="mt-auto">
                <p className="font-bold text-foreground text-sm">
                  {ervaring.name}
                </p>
                {ervaring.role && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {ervaring.role}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {hasMore && (
          <div className="mt-10 text-center">
            <Link
              href="/ervaringen"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
            >
              Meer ervaringen
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
