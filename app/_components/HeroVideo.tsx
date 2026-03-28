"use client";

import { Preloaded, usePreloadedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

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

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-warm via-background to-background">
      {/* Vibrant brand glow */}
      <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-brand-gold/12 blur-[100px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          {/* LEFT: Keywords + Text */}
          <div className="space-y-8">
            <div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.02] tracking-tight text-foreground">
                <span className="text-primary">Plezier</span>
                <br />
                <span className="text-brand-gold">Zelfexpressie</span>
                <br />
                <span className="text-foreground">&amp; Creëren</span>
              </h1>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl md:text-2xl font-extrabold text-foreground leading-snug">
                Ervaren in het begeleiden van naschoolse activiteiten
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed font-medium">
                Ik activeer de kinderen om een stukje van hunzelf mee te nemen
                in het creatief proces. Dit is mijn passie.{" "}
                <span className="text-primary font-bold">
                  Elk verhaal mag gehoord worden.
                </span>
              </p>
            </div>
          </div>

          {/* RIGHT: Video */}
          <div>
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
                  className="absolute inset-0 w-full h-full object-cover"
                  controls
                  playsInline
                />
              ) : videoUrl ? (
                <video
                  src={videoUrl}
                  className="absolute inset-0 w-full h-full object-cover"
                  controls
                  playsInline
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/5 to-brand-gold/5">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-brand-gold/15 flex items-center justify-center">
                      <svg className="w-8 h-8 text-brand-gold" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      Video wordt binnenkort toegevoegd
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
