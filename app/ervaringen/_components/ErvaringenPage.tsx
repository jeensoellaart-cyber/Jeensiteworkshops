"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Star, Quote } from "lucide-react";

export function ErvaringenPage({
  preloadedErvaringen,
}: {
  preloadedErvaringen: Preloaded<typeof api.ervaringen.list>;
}) {
  const ervaringen = usePreloadedQuery(preloadedErvaringen);

  return (
    <section className="flex-1 py-24 px-6 bg-background relative overflow-hidden min-h-screen">
      {/* Decorative blurs */}
      <div className="absolute -top-20 -right-20 w-[500px] h-[500px] rounded-full bg-brand-gold/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[80px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground text-center mb-14">
          Ervaringen
        </h1>

        {ervaringen && ervaringen.length > 0 ? (
          <div className="space-y-8">
            {ervaringen.map((ervaring) => (
              <div
                key={ervaring._id}
                className="group rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-8 md:p-10 transition-all duration-300 hover:shadow-xl relative"
              >
                {/* Quote icon */}
                <Quote className="h-10 w-10 text-brand-gold/15 absolute top-8 right-8" />

                {/* Stars */}
                {ervaring.rating && (
                  <div className="flex gap-0.5 mb-5">
                    {Array.from({ length: ervaring.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-5 w-5 fill-brand-gold text-brand-gold"
                      />
                    ))}
                  </div>
                )}

                {/* Text */}
                <p className="text-muted-foreground leading-relaxed text-base md:text-lg mb-6">
                  &ldquo;{ervaring.text}&rdquo;
                </p>

                {/* Author */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-gold/10 flex items-center justify-center">
                    <span className="text-brand-gold font-bold text-sm">
                      {ervaring.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-foreground">
                      {ervaring.name}
                    </p>
                    {ervaring.role && (
                      <p className="text-sm text-muted-foreground">
                        {ervaring.role}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-lg">
              Er zijn nog geen ervaringen toegevoegd.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
