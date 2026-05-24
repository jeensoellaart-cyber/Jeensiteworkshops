export const HERO_HEADLINE_COLORS = [
  { id: "primary", label: "Rood", swatch: "bg-primary" },
  { id: "gold", label: "Goud", swatch: "bg-brand-gold" },
  { id: "foreground", label: "Donker", swatch: "bg-foreground" },
  { id: "muted", label: "Grijs", swatch: "bg-muted-foreground" },
  { id: "accent", label: "Accent", swatch: "bg-accent" },
] as const;

export type HeroHeadlineColor = (typeof HERO_HEADLINE_COLORS)[number]["id"];

export const DEFAULT_HERO_PILLAR_TEXTS = [
  "Plezier",
  "Zelfexpressie",
  "& Creëren",
] as const;

export const DEFAULT_HERO_PILLAR_COLORS: HeroHeadlineColor[] = [
  "primary",
  "gold",
  "foreground",
];

const HERO_COLOR_CLASSES: Record<HeroHeadlineColor, string> = {
  primary: "text-primary",
  gold: "text-brand-gold",
  foreground: "text-foreground",
  muted: "text-muted-foreground",
  accent: "text-accent",
};

const FOOTER_COLOR_CLASSES: Record<HeroHeadlineColor, string> = {
  primary: "text-primary",
  gold: "text-brand-gold",
  foreground: "text-background",
  muted: "text-background/70",
  accent: "text-accent",
};

export function isHeroHeadlineColor(value: string | undefined): value is HeroHeadlineColor {
  return HERO_HEADLINE_COLORS.some((c) => c.id === value);
}

export function resolveHeroHeadlineColor(
  value: string | undefined,
  index: number
): HeroHeadlineColor {
  if (isHeroHeadlineColor(value)) return value;
  return DEFAULT_HERO_PILLAR_COLORS[index] ?? "foreground";
}

export function heroHeadlineColorClass(
  color: HeroHeadlineColor,
  context: "hero" | "footer" = "hero"
): string {
  return context === "footer"
    ? FOOTER_COLOR_CLASSES[color]
    : HERO_COLOR_CLASSES[color];
}
