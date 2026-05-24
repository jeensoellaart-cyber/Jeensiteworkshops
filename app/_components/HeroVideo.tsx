"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import {
  DEFAULT_HERO_PILLAR_TEXTS,
  type HeroHeadlineColor,
  heroHeadlineColorClass,
  resolveHeroHeadlineColor,
} from "@/lib/heroHeadline";

function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([^&?/#]+)/
  );
  return match ? match[1] : null;
}

function getVimeoId(url: string): string | null {
  const match = url.match(/vimeo\.com\/(\d+)/);
  return match ? match[1] : null;
}

function HeroHeadline({
  lines,
  className,
}: {
  lines: { text: string; color: HeroHeadlineColor }[];
  className: string;
}) {
  return (
    <h1 className={className}>
      {lines.map((line, i) => (
        <span key={i}>
          {i > 0 && <br />}
          <span className={cn(heroHeadlineColorClass(line.color, "hero"))}>
            {line.text}
          </span>
        </span>
      ))}
    </h1>
  );
}

function VideoEmbed({
  ytId,
  vimeoId,
  videoFileUrl,
  videoUrl,
}: {
  ytId: string | null;
  vimeoId: string | null;
  videoFileUrl: string | null;
  videoUrl: string | null;
}) {
  return (
    <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl ring-2 ring-primary/15 bg-muted">
      {ytId ? (
        <iframe
          src={`https://www.youtube.com/embed/${ytId}?autoplay=0&rel=0&modestbranding=1`}
          className="absolute inset-0 w-full h-full"
          allow="autoplay; encrypted-media; fullscreen"
          allowFullScreen
          title="Hero video"
        />
      ) : vimeoId ? (
        <iframe
          src={`https://player.vimeo.com/video/${vimeoId}?title=0&byline=0&portrait=0`}
          className="absolute inset-0 w-full h-full"
          allow="autoplay; fullscreen"
          allowFullScreen
          title="Hero video"
        />
      ) : videoFileUrl ? (
        <video
          src={videoFileUrl}
          className="absolute inset-0 w-full h-full object-contain"
          controls
          playsInline
        />
      ) : videoUrl ? (
        <video
          src={videoUrl}
          className="absolute inset-0 w-full h-full object-contain"
          controls
          playsInline
        />
      ) : null}
    </div>
  );
}

export function HeroVideo({
  preloadedSettings,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
}) {
  const settings = usePreloadedQuery(preloadedSettings);

  const videoUrl = settings?.heroVideoUrl || null;
  const videoFileUrl = settings?.heroVideoFileUrl || null;

  const ytId = videoUrl ? getYouTubeId(videoUrl) : null;
  const vimeoId = videoUrl ? getVimeoId(videoUrl) : null;

  const hasVideo = !!(ytId || vimeoId || videoFileUrl || videoUrl);

  const headlineLines = [
    {
      text: settings?.heroPillar1 || DEFAULT_HERO_PILLAR_TEXTS[0],
      color: resolveHeroHeadlineColor(settings?.heroPillar1Color, 0),
    },
    {
      text: settings?.heroPillar2 || DEFAULT_HERO_PILLAR_TEXTS[1],
      color: resolveHeroHeadlineColor(settings?.heroPillar2Color, 1),
    },
    {
      text: settings?.heroPillar3 || DEFAULT_HERO_PILLAR_TEXTS[2],
      color: resolveHeroHeadlineColor(settings?.heroPillar3Color, 2),
    },
  ];
  const heroSubtitle = settings?.heroSubtitle || "Ervaren in het begeleiden van naschoolse activiteiten";
  const heroText = settings?.heroText || "Ik activeer de kinderen om een stukje van hunzelf mee te nemen in het creatief proces. Dit is mijn passie.";
  const heroHighlight = settings?.heroHighlight || "Elk verhaal mag gehoord worden.";

  // No video — full-width cinematic hero
  if (!hasVideo) {
    return (
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-warm via-background to-background">
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-brand-gold/12 blur-[100px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-primary/[0.04] to-brand-gold/[0.04] blur-[60px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 md:px-6 py-16 md:py-32 relative z-10">
          <div className="text-center space-y-8 md:space-y-10">
            <HeroHeadline
              lines={headlineLines}
              className="text-[clamp(2.75rem,10vw,9rem)] font-black leading-[0.95] tracking-tight text-foreground"
            />

            <div className="max-w-2xl mx-auto space-y-4">
              <div className="w-16 h-[3px] bg-gradient-to-r from-primary to-brand-gold mx-auto rounded-full" />
              <h2 className="text-xl md:text-2xl font-extrabold text-foreground leading-snug">
                {heroSubtitle}
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed font-medium">
                {heroText}{" "}
                {heroHighlight && (
                  <span className="text-primary font-bold">
                    {heroHighlight}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Has video — side-by-side layout
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-warm via-background to-background">
      <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-brand-gold/12 blur-[100px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-24">
        {/* Desktop: side-by-side */}
        <div className="hidden md:grid md:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div>
              <HeroHeadline
                lines={headlineLines}
                className="text-6xl lg:text-7xl font-black leading-[1.02] tracking-tight text-foreground"
              />
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-extrabold text-foreground leading-snug">
                {heroSubtitle}
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                {heroText}{" "}
                {heroHighlight && (
                  <span className="text-primary font-bold">
                    {heroHighlight}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div>
            <VideoEmbed ytId={ytId} vimeoId={vimeoId} videoFileUrl={videoFileUrl} videoUrl={videoUrl} />
          </div>
        </div>

        {/* Mobile: stacked */}
        <div className="flex flex-col gap-5 md:hidden">
          <HeroHeadline
            lines={headlineLines}
            className="text-[clamp(2.5rem,10vw,3.5rem)] font-black leading-[1.02] tracking-tight text-foreground"
          />

          <VideoEmbed ytId={ytId} vimeoId={vimeoId} videoFileUrl={videoFileUrl} videoUrl={videoUrl} />

          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-foreground leading-snug">
              {heroSubtitle}
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed font-medium">
              {heroText}{" "}
              {heroHighlight && (
                <span className="text-primary font-bold">
                  {heroHighlight}
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
