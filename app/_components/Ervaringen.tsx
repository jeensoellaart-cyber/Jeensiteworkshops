"use client";

import Link from "next/link";
import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Calendar, Briefcase, GraduationCap } from "lucide-react";

export function Ervaringen({
  preloadedErvaringen,
}: {
  preloadedErvaringen: Preloaded<typeof api.ervaringen.list>;
}) {
  const ervaringen = usePreloadedQuery(preloadedErvaringen);

  if (!ervaringen || ervaringen.length === 0) return null;

  const projecten = ervaringen.filter((e) => (e.type || "project") === "project");
  const opleidingen = ervaringen.filter((e) => e.type === "opleiding");

  const visibleProjecten = projecten.slice(0, 3);
  const visibleOpleidingen = opleidingen.slice(0, 2);
  const hasMore = ervaringen.length > 5;

  return (
    <section className="py-12 md:py-20 px-4 md:px-6 bg-gradient-to-b from-background to-brand-warm/30 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-brand-gold/6 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-primary/4 blur-[80px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <h2 className="text-2xl md:text-4xl font-extrabold text-foreground text-center mb-8 md:mb-14">
          Ervaringen
        </h2>

        {/* Voltooide Projecten */}
        {visibleProjecten.length > 0 && (
          <div className="mb-10">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-5">
              <Briefcase className="h-5 w-5 text-primary" />
              Voltooide projecten
            </h3>
            <div className="space-y-4 md:space-y-6">
              {visibleProjecten.map((ervaring) => (
                <ErvaringCard key={ervaring._id} ervaring={ervaring} />
              ))}
            </div>
          </div>
        )}

        {/* Opleidingen */}
        {visibleOpleidingen.length > 0 && (
          <div>
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-5">
              <GraduationCap className="h-5 w-5 text-brand-gold" />
              Opleidingen
            </h3>
            <div className="space-y-4 md:space-y-6">
              {visibleOpleidingen.map((ervaring) => (
                <ErvaringCard key={ervaring._id} ervaring={ervaring} />
              ))}
            </div>
          </div>
        )}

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

function ErvaringCard({ ervaring }: { ervaring: any }) {
  return (
    <Link
      href={`/ervaringen#ervaring-${ervaring._id}`}
      className="block group rounded-2xl border border-border bg-card/80 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
    >
      <div className="flex flex-row">
        {ervaring.imageUrl && (
          <div className="w-24 sm:w-36 md:w-48 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ervaring.imageUrl}
              alt={ervaring.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex-1 p-4 md:p-8 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4 mb-1">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors truncate">
                {ervaring.title}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1.5 mt-0.5">
                <Briefcase className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                <span className="truncate">{ervaring.organization}</span>
              </p>
            </div>
            {ervaring.date && (
              <span className="flex items-center gap-1 text-[10px] sm:text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 sm:px-3 sm:py-1 rounded-full shrink-0 w-fit">
                <Calendar className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                {ervaring.date}
              </span>
            )}
          </div>
          {ervaring.description && (
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed mt-2 line-clamp-2 sm:line-clamp-3">
              {ervaring.description}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
