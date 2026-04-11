"use client";

import { Preloaded, usePreloadedQuery, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { CheckCircle2, Mail, ArrowRight, Star, Info } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FilmBackgroundIcons,
  SchrijvenBackgroundIcons,
} from "./BackgroundIcons";
import { ContactDialog } from "./ContactDialog";

function getCategoryColor(categories?: string[]) {
  if (!categories || categories.length === 0) return "primary";
  const lower = categories[0].toLowerCase();
  if (lower.includes("film")) return "primary";
  if (lower.includes("schrij")) return "brand-gold";
  return "primary";
}

function getCategoryBgIcons(category: string | null) {
  if (!category) return null;
  const lower = category.toLowerCase();
  if (lower.includes("film")) return <FilmBackgroundIcons />;
  if (lower.includes("schrij")) return <SchrijvenBackgroundIcons />;
  return null;
}

function StarRating({
  avgRating,
  count,
}: {
  avgRating: number;
  count: number;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3.5 w-3.5 ${
              star <= Math.round(avgRating)
                ? "fill-brand-gold text-brand-gold"
                : "text-muted-foreground/25"
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-muted-foreground">
        {avgRating.toFixed(1)} ({count})
      </span>
    </div>
  );
}

export function AanbodPage({
  preloadedServices,
  preloadedCategories,
}: {
  preloadedServices: Preloaded<typeof api.services.list>;
  preloadedCategories: Preloaded<typeof api.serviceCategories.list>;
}) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("categorie");
  const allServices = usePreloadedQuery(preloadedServices);
  const allCategories = usePreloadedQuery(preloadedCategories);
  const reviewStats = useQuery(api.reviews.stats) ?? [];

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory
  );
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [contactService, setContactService] = useState<string | null>(null);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const filteredServices = selectedCategory
    ? allServices.filter((s) =>
        s.categories && s.categories.includes(selectedCategory)
      )
    : allServices;

  const selectedCatDoc = selectedCategory
    ? allCategories.find((c) => c.name === selectedCategory)
    : null;

  const openContactDialog = (serviceTitle: string) => {
    setContactService(serviceTitle);
    setContactDialogOpen(true);
  };

  const statsMap = new Map(
    reviewStats.map((s) => [s.serviceId, s])
  );

  return (
    <>
      <section className="flex-1 py-24 px-6 bg-background relative overflow-hidden min-h-screen">
        {getCategoryBgIcons(selectedCategory)}

        <div className="max-w-4xl mx-auto relative z-10">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground text-center mb-4">
            {selectedCategory || "Mijn aanbod"}
          </h1>

          {selectedCatDoc?.description && (
            <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto leading-relaxed text-lg">
              {selectedCatDoc.description}
            </p>
          )}

          {!selectedCatDoc?.description && <div className="mb-12" />}

          {allCategories.length > 0 && (
            <div className="flex justify-center gap-3 mb-14 flex-wrap">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                  selectedCategory === null
                    ? "bg-foreground text-background shadow-lg"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                Al het aanbod
              </button>
              {allCategories.map((cat) => {
                const catColor = getCategoryColor([cat.name]);
                const isActive = selectedCategory === cat.name;
                return (
                  <button
                    key={cat._id}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                      isActive
                        ? catColor === "primary"
                          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                          : "bg-brand-gold text-white shadow-lg shadow-brand-gold/25"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}

          {filteredServices && filteredServices.length > 0 ? (
            <div className="space-y-8">
              {filteredServices.map((service) => {
                const color = getCategoryColor(service.categories);
                const hasImages =
                  service.imageUrls && service.imageUrls.length > 0;
                const stats = statsMap.get(service._id);
                return (
                  <div
                    key={service._id}
                    className={`group rounded-2xl border bg-card/80 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-xl ${
                      color === "primary"
                        ? "border-primary/10 hover:border-primary/30 hover:shadow-primary/5"
                        : "border-brand-gold/10 hover:border-brand-gold/30 hover:shadow-brand-gold/5"
                    }`}
                  >
                    {hasImages && (
                      <div
                        className={`grid gap-1 ${
                          service.imageUrls.length === 1
                            ? "grid-cols-1"
                            : "grid-cols-2"
                        }`}
                      >
                        {service.imageUrls.slice(0, 2).map((url, idx) => (
                          <div
                            key={idx}
                            className="aspect-[16/9] overflow-hidden bg-muted"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt={`${service.title} ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-8 md:p-10">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 flex-wrap mb-4">
                            {service.categories && service.categories.map((cat) => (
                              <span
                                key={cat}
                                className={`inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
                                  cat.toLowerCase().includes("film")
                                    ? "bg-primary/10 text-primary"
                                    : cat.toLowerCase().includes("schrij")
                                      ? "bg-brand-gold/15 text-brand-gold"
                                      : "bg-primary/10 text-primary"
                                }`}
                              >
                                {cat}
                              </span>
                            ))}
                            {stats && (
                              <StarRating
                                avgRating={stats.avgRating}
                                count={stats.count}
                              />
                            )}
                          </div>

                          <Link
                            href={`/mijn-aanbod/${service._id}`}
                            className={`text-2xl font-extrabold text-foreground mb-3 transition-colors block hover:underline decoration-2 underline-offset-4 ${
                              color === "primary"
                                ? "group-hover:text-primary"
                                : "group-hover:text-brand-gold"
                            }`}
                          >
                            {service.title}
                          </Link>
                          {service.description && (
                            <p className="text-muted-foreground leading-relaxed">
                              {service.description}
                            </p>
                          )}

                          {service.features && service.features.length > 0 && (
                            <div className="mt-6 space-y-3">
                              {service.customizable && (
                                <div className="mb-1">
                                  <span className="group/tip relative inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 cursor-help">
                                    <Info className="h-3 w-3" />
                                    Aanpasbaar op aanvraag
                                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-lg bg-foreground text-background text-xs font-normal whitespace-nowrap opacity-0 group-hover/tip:opacity-100 transition-opacity pointer-events-none shadow-lg z-10">
                                      Dit aanbod kan op aanvraag aangepast worden aan jouw wensen.
                                    </span>
                                  </span>
                                </div>
                              )}
                              {service.features.map(
                                (
                                  feature: {
                                    title: string;
                                    description: string;
                                    duration?: string;
                                  },
                                  idx: number
                                ) => (
                                  <div
                                    key={idx}
                                    className="flex items-start gap-3"
                                  >
                                    <CheckCircle2
                                      className={`h-5 w-5 shrink-0 mt-0.5 ${
                                        color === "primary"
                                          ? "text-primary"
                                          : "text-brand-gold"
                                      }`}
                                    />
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        {feature.title && (
                                          <span className="font-bold text-foreground text-sm">
                                            {feature.title}
                                          </span>
                                        )}
                                        {feature.duration && (
                                          <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                                            {feature.duration}
                                          </span>
                                        )}
                                      </div>
                                      {feature.description && (
                                        <p className="text-muted-foreground text-sm mt-0.5">
                                          {feature.description}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          )}

                          <Link
                            href={`/mijn-aanbod/${service._id}`}
                            className={`inline-flex items-center gap-2 mt-6 text-sm font-bold transition-colors ${
                              color === "primary"
                                ? "text-primary hover:text-primary/80"
                                : "text-brand-gold hover:text-brand-gold/80"
                            }`}
                          >
                            Bekijk details
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>

                        <div className="flex flex-col gap-3 items-start md:items-end md:min-w-[180px]">
                          {service.price !== undefined &&
                            service.price !== null && (
                              <span className="text-base font-extrabold text-foreground">
                                €{service.price}
                                {service.priceUnit
                                  ? ` ${service.priceUnit}`
                                  : ""}
                              </span>
                            )}

                          <button
                            onClick={() => openContactDialog(service.title)}
                            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer shadow-md ${
                              color === "primary"
                                ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/20"
                                : "bg-brand-gold text-white hover:bg-brand-gold/90 shadow-brand-gold/20"
                            }`}
                          >
                            <Mail className="h-4 w-4" />
                            Contact
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-lg">
                Er zijn nog geen diensten toegevoegd voor deze categorie.
              </p>
            </div>
          )}
        </div>
      </section>

      <ContactDialog
        open={contactDialogOpen}
        onOpenChange={setContactDialogOpen}
        services={allServices}
        preselectedService={contactService}
      />
    </>
  );
}
