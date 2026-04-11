"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Heart, ExternalLink } from "lucide-react";

export function GoedeDoelenPage({
  preloadedCharities,
}: {
  preloadedCharities: Preloaded<typeof api.charities.list>;
}) {
  const charities = usePreloadedQuery(preloadedCharities);

  return (
    <section className="flex-1 py-16 md:py-24 px-4 md:px-6 bg-background relative overflow-hidden min-h-screen">
      <div className="absolute -top-20 -right-20 w-[500px] h-[500px] rounded-full bg-rose-500/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[80px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center mx-auto mb-5">
            <Heart className="h-8 w-8 text-rose-500" />
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-foreground mb-4">
            Goede doelen
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            Een deel van mijn inkomsten gaat naar goede doelen die mij na aan het hart liggen.
            Ik geloof dat creativiteit niet alleen levens verrijkt, maar ook de wereld een stukje beter kan maken.
          </p>
        </div>

        {charities && charities.length > 0 ? (
          <div className="space-y-6">
            {charities.map((charity) => (
              <div
                key={charity._id}
                className="group rounded-2xl border border-border bg-card/80 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-xl hover:border-rose-500/20"
              >
                <div className="flex flex-row">
                  {charity.imageUrl && (
                    <div className="w-24 sm:w-36 md:w-52 shrink-0 bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={charity.imageUrl}
                        alt={charity.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex-1 p-5 sm:p-6 md:p-8 min-w-0">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-foreground group-hover:text-rose-500 transition-colors">
                      {charity.name}
                    </h2>
                    {charity.description && (
                      <p className="text-muted-foreground text-sm leading-relaxed mt-2 sm:mt-3">
                        {charity.description}
                      </p>
                    )}
                    {charity.url && (
                      <a
                        href={charity.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-500 hover:text-rose-600 mt-3 transition-colors"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Website bezoeken
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <Heart className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">
              Er zijn nog geen goede doelen toegevoegd.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
