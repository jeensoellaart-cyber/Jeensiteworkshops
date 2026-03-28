"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function LegalPageContent({
  preloadedSettings,
  type,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
  type: "terms" | "privacy";
}) {
  const settings = usePreloadedQuery(preloadedSettings);
  const content =
    type === "terms" ? settings?.termsContent : settings?.privacyContent;
  const title =
    type === "terms" ? "Algemene Voorwaarden" : "Privacybeleid";

  return (
    <section className="py-24 px-6 bg-background min-h-screen">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Terug naar home
        </Link>

        <h1 className="text-4xl font-black text-foreground mb-8">{title}</h1>

        {content ? (
          <div className="prose prose-lg dark:prose-invert max-w-none">
            {content.split("\n").map((paragraph, idx) => (
              <p key={idx} className="text-muted-foreground leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-lg">
              {type === "terms"
                ? "Er zijn nog geen algemene voorwaarden gepubliceerd."
                : "Er is nog geen privacybeleid gepubliceerd."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
