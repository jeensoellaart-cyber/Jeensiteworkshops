"use client";

import Link from "next/link";
import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Calendar, Briefcase } from "lucide-react";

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

        <div className="space-y-6">
          {visible.map((ervaring) => (
            <div
              key={ervaring._id}
              className="group rounded-2xl border border-border bg-card/80 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
            >
              <div className="flex flex-col md:flex-row">
                {/* Image */}
                {ervaring.imageUrl && (
                  <div className="md:w-48 md:shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ervaring.imageUrl}
                      alt={ervaring.title}
                      className="w-full h-48 md:h-full object-cover"
                    />
                  </div>
                )}

                {/* Content */}
                <div className="flex-1 p-6 md:p-8">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                        {ervaring.title}
                      </h3>
                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <Briefcase className="h-3.5 w-3.5" />
                        {ervaring.organization}
                      </p>
                    </div>
                    {ervaring.date && (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full shrink-0">
                        <Calendar className="h-3 w-3" />
                        {ervaring.date}
                      </span>
                    )}
                  </div>
                  {ervaring.description && (
                    <p className="text-muted-foreground text-sm leading-relaxed mt-3 line-clamp-3">
                      {ervaring.description}
                    </p>
                  )}
                </div>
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
              Alle ervaringen
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
