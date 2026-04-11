"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Sparkles, Heart, Lightbulb } from "lucide-react";

const PILLAR_THEMES = [
  {
    // Plezier — red glass
    icon: <Heart className="h-7 w-7" />,
    iconBg: "bg-primary/15 text-primary",
    glass: "bg-primary/[0.06] border-primary/20 hover:bg-primary/[0.10] hover:shadow-primary/10",
  },
  {
    // Zelfexpressie — gold glass
    icon: <Sparkles className="h-7 w-7" />,
    iconBg: "bg-brand-gold/15 text-brand-gold",
    glass: "bg-brand-gold/[0.06] border-brand-gold/20 hover:bg-brand-gold/[0.10] hover:shadow-brand-gold/10",
  },
  {
    // Creëren — dark/light glass
    icon: <Lightbulb className="h-7 w-7" />,
    iconBg: "bg-foreground/10 text-foreground",
    glass: "bg-foreground/[0.04] border-foreground/15 hover:bg-foreground/[0.08] hover:shadow-foreground/5",
  },
];

export function MijnPilaren({
  preloadedPillars,
}: {
  preloadedPillars: Preloaded<typeof api.pillars.list>;
}) {
  const pillars = usePreloadedQuery(preloadedPillars);

  if (!pillars || pillars.length === 0) return null;

  return (
    <section className="py-10 md:py-20 px-4 md:px-6 bg-gradient-to-b from-brand-warm/40 to-background relative overflow-hidden">
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-primary/4 blur-[100px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <h2 className="text-2xl md:text-4xl font-extrabold text-foreground text-center mb-8 md:mb-14">
          Mijn pilaren
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {pillars.map((pillar, i) => {
            const theme = PILLAR_THEMES[i % PILLAR_THEMES.length];
            return (
              <div
                key={pillar._id}
                className={`group rounded-2xl border backdrop-blur-sm p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${theme.glass}`}
              >
                <div
                  className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 ${theme.iconBg}`}
                >
                  {theme.icon}
                </div>
                <h3 className="text-xl font-extrabold text-foreground mb-3">
                  {pillar.name}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-sm">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
