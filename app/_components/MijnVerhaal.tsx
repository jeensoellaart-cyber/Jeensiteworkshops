"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

function getFontSizeClass(size?: string) {
  switch (size) {
    case "sm": return "text-sm";
    case "lg": return "text-lg";
    case "xl": return "text-xl";
    case "2xl": return "text-2xl";
    default: return "text-base md:text-lg";
  }
}

function getFontWeightClass(weight?: string) {
  switch (weight) {
    case "medium": return "font-medium";
    case "semibold": return "font-semibold";
    case "bold": return "font-bold";
    case "extrabold": return "font-extrabold";
    default: return "font-normal";
  }
}

function getTextAlignClass(align?: string) {
  switch (align) {
    case "left": return "text-left";
    case "right": return "text-right";
    default: return "text-center";
  }
}

export function MijnVerhaal({
  preloadedMyStory,
  preloadedStorySections,
}: {
  preloadedMyStory: Preloaded<typeof api.myStory.get>;
  preloadedStorySections: Preloaded<typeof api.storySections.list>;
}) {
  const story = usePreloadedQuery(preloadedMyStory);
  const sections = usePreloadedQuery(preloadedStorySections);

  const hasSections = sections && sections.length > 0;
  const hasLegacy = story && story.text;

  if (!hasSections && !hasLegacy) return null;

  return (
    <section className="py-10 md:py-20 px-4 md:px-6 bg-background relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-brand-gold/8 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-primary/5 blur-[80px] pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10">
        <h2 className="text-2xl md:text-4xl font-extrabold text-foreground text-center mb-6 md:mb-10">
          Mijn verhaal
        </h2>

        {hasSections ? (
          <div className="space-y-6">
            {sections.map((section) => (
              <div
                key={section._id}
                className="rounded-2xl bg-gradient-to-br from-brand-warm/60 to-card border border-border p-8 md:p-12"
              >
                <div
                  className={`text-muted-foreground leading-relaxed space-y-4 ${getFontSizeClass(section.fontSize)} ${getFontWeightClass(section.fontWeight)} ${getTextAlignClass(section.textAlign)}`}
                >
                  {section.text.split("\n").map((paragraph, i) =>
                    paragraph.trim() === "" ? (
                      <div key={i} className="h-3" />
                    ) : (
                      <p key={i}>{paragraph}</p>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Fallback: legacy single-text format */
          <div className="rounded-2xl bg-gradient-to-br from-brand-warm/60 to-card border border-border p-8 md:p-12">
            <div className="text-muted-foreground leading-relaxed text-center space-y-4 text-base md:text-lg">
              {story!.text.split("\n").map((paragraph, i) =>
                paragraph.trim() === "" ? (
                  <div key={i} className="h-3" />
                ) : (
                  <p key={i}>{paragraph}</p>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
