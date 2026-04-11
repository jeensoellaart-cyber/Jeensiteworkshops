"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowLeft, Calendar, Briefcase, GraduationCap } from "lucide-react";
import Link from "next/link";

export function ErvaringDetailPage({
  preloadedErvaring,
}: {
  preloadedErvaring: Preloaded<typeof api.ervaringen.getById>;
}) {
  const ervaring = usePreloadedQuery(preloadedErvaring);

  if (!ervaring) {
    return (
      <section className="flex-1 py-24 px-6 min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">
            Ervaring niet gevonden
          </h1>
          <Link
            href="/ervaringen"
            className="inline-flex items-center gap-2 text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Terug naar ervaringen
          </Link>
        </div>
      </section>
    );
  }

  const isOpleiding = ervaring.type === "opleiding";

  return (
    <section className="flex-1 py-16 md:py-24 px-4 md:px-6 bg-background min-h-screen relative overflow-hidden">
      <div className="absolute -top-20 -right-20 w-[500px] h-[500px] rounded-full bg-brand-gold/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[80px] pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10">
        <Link
          href="/ervaringen"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Terug naar ervaringen
        </Link>

        <div className="mb-4">
          {isOpleiding ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold">
              <GraduationCap className="h-3.5 w-3.5" />
              Opleiding
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
              <Briefcase className="h-3.5 w-3.5" />
              Project
            </span>
          )}
        </div>

        <h1 className="text-3xl md:text-5xl font-black text-foreground mb-3">
          {ervaring.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 mb-8">
          <p className="text-muted-foreground font-medium flex items-center gap-2">
            <Briefcase className="h-4 w-4 shrink-0" />
            {ervaring.organization}
          </p>
          {ervaring.date && (
            <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
              <Calendar className="h-3.5 w-3.5" />
              {ervaring.date}
            </span>
          )}
        </div>

        {ervaring.imageUrl && (
          <div className="rounded-2xl overflow-hidden bg-muted border border-border mb-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ervaring.imageUrl}
              alt={ervaring.title}
              className="w-full h-auto object-cover"
            />
          </div>
        )}

        {ervaring.description && (
          <div className="prose prose-lg max-w-none">
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed whitespace-pre-line">
              {ervaring.description}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
