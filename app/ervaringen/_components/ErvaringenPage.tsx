"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Calendar, Briefcase } from "lucide-react";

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
                className="group rounded-2xl border border-border bg-card/80 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-xl"
              >
                <div className="flex flex-col md:flex-row">
                  {/* Image */}
                  {ervaring.imageUrl && (
                    <div className="md:w-64 md:shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ervaring.imageUrl}
                        alt={ervaring.title}
                        className="w-full h-56 md:h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 p-8 md:p-10">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <h2 className="text-xl md:text-2xl font-extrabold text-foreground group-hover:text-primary transition-colors">
                          {ervaring.title}
                        </h2>
                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-1.5 mt-1">
                          <Briefcase className="h-4 w-4" />
                          {ervaring.organization}
                        </p>
                      </div>
                      {ervaring.date && (
                        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted px-3 py-1.5 rounded-full shrink-0">
                          <Calendar className="h-3.5 w-3.5" />
                          {ervaring.date}
                        </span>
                      )}
                    </div>
                    {ervaring.description && (
                      <p className="text-muted-foreground leading-relaxed mt-4">
                        {ervaring.description}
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
