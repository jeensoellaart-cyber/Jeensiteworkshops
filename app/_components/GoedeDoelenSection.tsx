"use client";

import Link from "next/link";
import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Heart, ArrowRight, ExternalLink } from "lucide-react";

export function GoedeDoelenSection({
  preloadedCharities,
}: {
  preloadedCharities: Preloaded<typeof api.charities.list>;
}) {
  const charities = usePreloadedQuery(preloadedCharities);

  if (!charities || charities.length === 0) return null;

  return (
    <section className="py-12 md:py-20 px-4 md:px-6 bg-gradient-to-b from-brand-warm/30 to-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-rose-500/4 blur-[100px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-8 md:mb-12">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 flex items-center justify-center mx-auto mb-4">
            <Heart className="h-7 w-7 text-rose-500" />
          </div>
          <h2 className="text-2xl md:text-4xl font-extrabold text-foreground mb-3">
            Goede doelen
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto leading-relaxed">
            Een deel van mijn inkomsten gaat naar goede doelen die mij na aan het hart liggen.
          </p>
        </div>

        <div className={`grid gap-6 ${charities.length === 1 ? "max-w-md mx-auto" : "sm:grid-cols-2"}`}>
          {charities.map((charity) => (
            <div
              key={charity._id}
              className="group rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 hover:border-rose-500/20"
            >
              <div className="flex items-start gap-4">
                {charity.imageUrl ? (
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-muted shrink-0 border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={charity.imageUrl}
                      alt={charity.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0">
                    <Heart className="h-6 w-6 text-rose-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-foreground group-hover:text-rose-500 transition-colors">
                    {charity.name}
                  </h3>
                  {charity.description && (
                    <p className="text-muted-foreground text-sm leading-relaxed mt-1">
                      {charity.description}
                    </p>
                  )}
                  {charity.url && (
                    <a
                      href={charity.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium text-rose-500 hover:text-rose-600 mt-2 transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Website bezoeken
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/goede-doelen"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-rose-500 text-white font-bold text-sm hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/25"
          >
            Meer over goede doelen
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
