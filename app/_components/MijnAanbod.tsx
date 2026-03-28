"use client";

import Link from "next/link";
import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight } from "lucide-react";
import { FilmCameraIcon, WritingPenIcon } from "./icons";

// Map category names to icons and colors
function getCategoryTheme(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes("film")) {
    return {
      icon: <FilmCameraIcon className="w-16 h-16 text-primary" />,
      bg: "bg-primary/8 hover:bg-primary/12",
      border: "hover:border-primary/40",
      accent: "text-primary",
      shadow: "hover:shadow-primary/10",
    };
  }
  if (lower.includes("schrij")) {
    return {
      icon: <WritingPenIcon className="w-16 h-16 text-brand-gold" />,
      bg: "bg-brand-gold/8 hover:bg-brand-gold/12",
      border: "hover:border-brand-gold/40",
      accent: "text-brand-gold",
      shadow: "hover:shadow-brand-gold/10",
    };
  }
  // Default
  return {
    icon: null,
    bg: "bg-primary/8 hover:bg-primary/12",
    border: "hover:border-primary/40",
    accent: "text-primary",
    shadow: "hover:shadow-primary/10",
  };
}

export function MijnAanbod({
  preloadedServices,
  preloadedCategories,
}: {
  preloadedServices: Preloaded<typeof api.services.list>;
  preloadedCategories: Preloaded<typeof api.serviceCategories.list>;
}) {
  const services = usePreloadedQuery(preloadedServices);
  const categories = usePreloadedQuery(preloadedCategories);

  if (
    (!services || services.length === 0) &&
    (!categories || categories.length === 0)
  )
    return null;

  // Count services per category
  const countMap = new Map<string, number>();
  for (const s of services) {
    if (s.category) {
      countMap.set(s.category, (countMap.get(s.category) || 0) + 1);
    }
  }

  return (
    <section className="py-24 px-6 bg-gradient-to-b from-background to-brand-warm/30 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-primary/4 to-brand-gold/4 blur-[80px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <h2 className="text-3xl md:text-4xl font-extrabold text-foreground text-center mb-14">
          Mijn aanbod
        </h2>

        {/* Category cards — from serviceCategories table */}
        {categories.length > 0 ? (
          <div
            className={`grid gap-6 ${categories.length === 1 ? "max-w-md mx-auto" : "sm:grid-cols-2"}`}
          >
            {categories.map((cat) => {
              const theme = getCategoryTheme(cat.name);
              const count = countMap.get(cat.name) || 0;
              return (
                <Link
                  key={cat._id}
                  href={`/mijn-aanbod?categorie=${encodeURIComponent(cat.name)}`}
                  className={`group relative rounded-2xl border border-border bg-card p-10 text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1 block ${theme.border} ${theme.shadow}`}
                >
                  {theme.icon && (
                    <div
                      className={`w-24 h-24 rounded-2xl mx-auto flex items-center justify-center mb-6 transition-colors ${theme.bg}`}
                    >
                      {theme.icon}
                    </div>
                  )}
                  <h3 className="text-2xl font-extrabold mb-2">
                    <span className={theme.accent}>{cat.name}</span>
                  </h3>
                  {cat.description && (
                    <p className="text-muted-foreground text-sm mb-4 leading-relaxed max-w-sm mx-auto">
                      {cat.description}
                    </p>
                  )}
                  {count > 0 && (
                    <p className="text-muted-foreground/70 text-xs mb-4">
                      {count} {count === 1 ? "workshop" : "workshops"}{" "}
                      beschikbaar
                    </p>
                  )}
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-bold ${theme.accent}`}
                  >
                    Bekijk aanbod
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center">
            <Link
              href="/mijn-aanbod"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
            >
              Bekijk alles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
