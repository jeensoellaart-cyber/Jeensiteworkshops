"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Mail, Phone, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_HERO_PILLAR_TEXTS,
  heroHeadlineColorClass,
  resolveHeroHeadlineColor,
} from "@/lib/heroHeadline";

export function Footer() {
  const year = new Date().getFullYear();
  const settings = useQuery(api.siteSettings.get);
  const siteName = settings?.siteName || "Jane Sulaert";
  const logoUrl = settings?.logoUrl || null;
  const footerHeadlineLines = [
    {
      text: settings?.heroPillar1 || DEFAULT_HERO_PILLAR_TEXTS[0],
      color: resolveHeroHeadlineColor(settings?.heroPillar1Color, 0),
    },
    {
      text: settings?.heroPillar2 || DEFAULT_HERO_PILLAR_TEXTS[1],
      color: resolveHeroHeadlineColor(settings?.heroPillar2Color, 1),
    },
    {
      text: (settings?.heroPillar3 || DEFAULT_HERO_PILLAR_TEXTS[2]).replace(/^&\s*/, ""),
      color: resolveHeroHeadlineColor(settings?.heroPillar3Color, 2),
    },
  ];
  const phone = settings?.phone;
  const displayEmail = settings?.contactEmailDisplay;
  const kvk = settings?.kvkNumber;
  const hasTerms = !!settings?.termsContent;
  const hasPrivacy = !!settings?.privacyContent;

  return (
    <footer className="py-10 md:py-16 px-4 md:px-6 bg-foreground text-background relative overflow-hidden">
      {/* Subtle brand glow */}
      <div className="absolute top-0 left-1/3 w-[300px] h-[200px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[250px] h-[150px] bg-brand-gold/8 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Top section: Brand + Contact info + Nav */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* Brand — hidden on mobile */}
          <div className="hidden md:block">
            <div className="flex items-center gap-2.5 mb-3">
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
            <p className="text-sm font-medium">
              {footerHeadlineLines.map((line, i) => (
                <span key={i}>
                  {i > 0 && " · "}
                  <span
                    className={cn(
                      "font-bold",
                      heroHeadlineColorClass(line.color, "footer")
                    )}
                  >
                    {line.text}
                  </span>
                </span>
              ))}
            </p>
          </div>

          {/* Contact info */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-background/60 mb-4">
              Contact
            </h4>
            {displayEmail && (
              <a
                href={`mailto:${displayEmail}`}
                className="flex items-center gap-2.5 text-sm text-background/70 hover:text-background transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0" />
                {displayEmail}
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-2.5 text-sm text-background/70 hover:text-background transition-colors"
              >
                <Phone className="h-4 w-4 shrink-0" />
                {phone}
              </a>
            )}
            {kvk && (
              <div className="flex items-center gap-2.5 text-sm text-background/70">
                <Building2 className="h-4 w-4 shrink-0" />
                KvK: {kvk}
              </div>
            )}
          </div>

          {/* Navigation links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-background/60 mb-4">
              Pagina&apos;s
            </h4>
            <div className="flex flex-col gap-2">
              <Link
                href="/mijn-aanbod"
                className="text-sm text-background/70 hover:text-background transition-colors w-fit"
              >
                Mijn aanbod
              </Link>
              <Link
                href="/ervaringen"
                className="text-sm text-background/70 hover:text-background transition-colors w-fit"
              >
                Ervaringen
              </Link>
              <Link
                href="/goede-doelen"
                className="text-sm text-background/70 hover:text-background transition-colors w-fit"
              >
                Goede doelen
              </Link>
              <Link
                href="/gallery"
                className="text-sm text-background/70 hover:text-background transition-colors w-fit"
              >
                Galerij
              </Link>
              {hasTerms && (
                <Link
                  href="/voorwaarden"
                  className="text-sm text-background/70 hover:text-background transition-colors w-fit"
                >
                  Algemene voorwaarden
                </Link>
              )}
              {hasPrivacy && (
                <Link
                  href="/privacy"
                  className="text-sm text-background/70 hover:text-background transition-colors w-fit"
                >
                  Privacybeleid
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-background/10 flex flex-col sm:flex-row items-center justify-between gap-3">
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
