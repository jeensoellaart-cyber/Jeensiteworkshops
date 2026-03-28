"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export function Footer() {
  const year = new Date().getFullYear();
  const settings = useQuery(api.siteSettings.get);
  const siteName = settings?.siteName || "Jane Sulaert";
  const logoUrl = settings?.logoUrl || null;

  return (
    <footer className="py-14 px-6 bg-foreground text-background relative overflow-hidden">
      {/* Subtle brand glow */}
      <div className="absolute top-0 left-1/3 w-[300px] h-[200px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[250px] h-[150px] bg-brand-gold/8 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="flex items-center gap-2.5 justify-center md:justify-start">
              {logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt="Logo"
                  className="w-8 h-8 rounded-lg object-contain"
                />
              )}
              <h3 className="text-xl font-extrabold">{siteName}</h3>
            </div>
            <p className="text-sm mt-2 font-medium">
              <span className="text-primary font-bold">Plezier</span> ·{" "}
              <span className="text-brand-gold font-bold">Zelfexpressie</span> ·{" "}
              <span className="text-background font-bold">Creëren</span>
            </p>
          </div>

          {/* Navigation links */}
          <div className="flex items-center gap-3">
            <Link
              href="/mijn-aanbod"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-background/20 text-sm font-bold text-background hover:bg-background/10 transition-colors"
            >
              Mijn aanbod
            </Link>
            <Link
              href="/ervaringen"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-background/20 text-sm font-bold text-background hover:bg-background/10 transition-colors"
            >
              Ervaringen
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-background/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-background/40 font-medium">
            © {year} {siteName}. Alle rechten voorbehouden.
          </p>
          <span className="text-xs text-background/40 font-medium">
            Film &amp; Creatief Schrijven
          </span>
        </div>
      </div>
    </footer>
  );
}
