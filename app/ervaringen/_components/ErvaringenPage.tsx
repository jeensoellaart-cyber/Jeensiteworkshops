"use client";

import Link from "next/link";
import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Calendar, Briefcase, GraduationCap } from "lucide-react";
import { useState } from "react";

export function ErvaringenPage({
  preloadedErvaringen,
}: {
  preloadedErvaringen: Preloaded<typeof api.ervaringen.list>;
}) {
  const ervaringen = usePreloadedQuery(preloadedErvaringen);
  const [activeTab, setActiveTab] = useState<"all" | "project" | "opleiding">("all");

  const projecten = ervaringen.filter((e) => (e.type || "project") === "project");
  const opleidingen = ervaringen.filter((e) => e.type === "opleiding");

  const filtered =
    activeTab === "all"
      ? ervaringen
      : activeTab === "project"
        ? projecten
        : opleidingen;

  return (
    <section className="flex-1 py-16 md:py-24 px-4 md:px-6 bg-background relative overflow-hidden min-h-screen">
      <div className="absolute -top-20 -right-20 w-[500px] h-[500px] rounded-full bg-brand-gold/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[80px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-foreground text-center mb-8 md:mb-10">
          Ervaringen
        </h1>

        {/* Filter tabs */}
        {(projecten.length > 0 && opleidingen.length > 0) && (
          <div className="flex justify-center gap-3 mb-10 flex-wrap">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                activeTab === "all"
                  ? "bg-foreground text-background shadow-lg"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              Alles ({ervaringen.length})
            </button>
            <button
              onClick={() => setActiveTab("project")}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "project"
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              Voltooide projecten ({projecten.length})
            </button>
            <button
              onClick={() => setActiveTab("opleiding")}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "opleiding"
                  ? "bg-brand-gold text-white shadow-lg shadow-brand-gold/25"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Opleidingen ({opleidingen.length})
            </button>
          </div>
        )}

        {filtered && filtered.length > 0 ? (
          <div className="space-y-4 md:space-y-8">
            {filtered.map((ervaring) => (
              <Link
                key={ervaring._id}
                href={`/ervaringen/${ervaring._id}`}
                className="block group rounded-2xl border border-border bg-card/80 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
              >
                <div className="flex flex-row">
                  {ervaring.imageUrl && (
                    <div className="w-24 sm:w-36 md:w-64 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ervaring.imageUrl}
                        alt={ervaring.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex-1 p-4 sm:p-6 md:p-8 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4 mb-1 md:mb-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {ervaring.type === "opleiding" ? (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-brand-gold/10 text-brand-gold">
                              Opleiding
                            </span>
                          ) : (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary">
                              Project
                            </span>
                          )}
                        </div>
                        <h2 className="text-sm sm:text-lg md:text-2xl font-extrabold text-foreground group-hover:text-primary transition-colors truncate">
                          {ervaring.title}
                        </h2>
                        <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1.5 mt-0.5">
                          <Briefcase className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                          <span className="truncate">{ervaring.organization}</span>
                        </p>
                      </div>
                      {ervaring.date && (
                        <span className="flex items-center gap-1 text-[10px] sm:text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full shrink-0 w-fit">
                          <Calendar className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
                          {ervaring.date}
                        </span>
                      )}
                    </div>
                    {ervaring.description && (
                      <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed mt-2 line-clamp-3">
                        {ervaring.description}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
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
