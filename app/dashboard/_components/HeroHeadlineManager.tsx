"use client";

import { useState, useEffect } from "react";
import { Preloaded, usePreloadedQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { Heading, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_HERO_PILLAR_COLORS,
  DEFAULT_HERO_PILLAR_TEXTS,
  HERO_HEADLINE_COLORS,
  type HeroHeadlineColor,
  heroHeadlineColorClass,
  resolveHeroHeadlineColor,
} from "@/lib/heroHeadline";

function ColorPicker({
  value,
  onChange,
}: {
  value: HeroHeadlineColor;
  onChange: (color: HeroHeadlineColor) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {HERO_HEADLINE_COLORS.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.id)}
          className={cn(
            "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-all",
            value === option.id
              ? "border-primary bg-primary/5 ring-2 ring-primary/30"
              : "border-border hover:border-primary/40 hover:bg-muted/50"
          )}
        >
          <span
            className={cn("h-4 w-4 shrink-0 rounded-full", option.swatch)}
            aria-hidden
          />
          {option.label}
        </button>
      ))}
    </div>
  );
}

function HeadlineRow({
  index,
  label,
  text,
  color,
  onTextChange,
  onColorChange,
}: {
  index: number;
  label: string;
  text: string;
  color: HeroHeadlineColor;
  onTextChange: (text: string) => void;
  onColorChange: (color: HeroHeadlineColor) => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card/50 p-5 space-y-4">
      <Label className="text-base font-semibold">{label}</Label>
      <div className="space-y-2">
        <Label className="text-muted-foreground font-normal">Tekst</Label>
        <Input
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={DEFAULT_HERO_PILLAR_TEXTS[index]}
        />
      </div>
      <div className="space-y-2">
        <Label className="text-muted-foreground font-normal">Kleur</Label>
        <ColorPicker value={color} onChange={onColorChange} />
      </div>
      <p
        className={cn(
          "text-3xl font-black leading-tight",
          heroHeadlineColorClass(color, "hero")
        )}
      >
        {text || DEFAULT_HERO_PILLAR_TEXTS[index]}
      </p>
    </div>
  );
}

export function HeroHeadlineManager({
  preloadedSettings,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
}) {
  const settings = usePreloadedQuery(preloadedSettings);
  const upsertSettings = useMutation(api.siteSettings.upsert);

  const [text1, setText1] = useState<string>(DEFAULT_HERO_PILLAR_TEXTS[0]);
  const [text2, setText2] = useState<string>(DEFAULT_HERO_PILLAR_TEXTS[1]);
  const [text3, setText3] = useState<string>(DEFAULT_HERO_PILLAR_TEXTS[2]);
  const [color1, setColor1] = useState<HeroHeadlineColor>(DEFAULT_HERO_PILLAR_COLORS[0]);
  const [color2, setColor2] = useState<HeroHeadlineColor>(DEFAULT_HERO_PILLAR_COLORS[1]);
  const [color3, setColor3] = useState<HeroHeadlineColor>(DEFAULT_HERO_PILLAR_COLORS[2]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setText1(settings.heroPillar1 || DEFAULT_HERO_PILLAR_TEXTS[0]);
    setText2(settings.heroPillar2 || DEFAULT_HERO_PILLAR_TEXTS[1]);
    setText3(settings.heroPillar3 || DEFAULT_HERO_PILLAR_TEXTS[2]);
    setColor1(resolveHeroHeadlineColor(settings.heroPillar1Color, 0));
    setColor2(resolveHeroHeadlineColor(settings.heroPillar2Color, 1));
    setColor3(resolveHeroHeadlineColor(settings.heroPillar3Color, 2));
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await upsertSettings({
        heroPillar1: text1.trim() || undefined,
        heroPillar2: text2.trim() || undefined,
        heroPillar3: text3.trim() || undefined,
        heroPillar1Color: color1,
        heroPillar2Color: color2,
        heroPillar3Color: color3,
      });
      toast.success("Hoofdtrefwoorden opgeslagen!");
    } catch {
      toast.error("Fout bij opslaan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Heading className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Hoofdtrefwoorden</CardTitle>
            <CardDescription>
              De drie grote woorden bovenaan de homepage (Plezier, Zelfexpressie,
              Creëren). Pas tekst en kleur per regel aan.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <HeadlineRow
          index={0}
          label="Eerste woord"
          text={text1}
          color={color1}
          onTextChange={setText1}
          onColorChange={setColor1}
        />
        <HeadlineRow
          index={1}
          label="Tweede woord"
          text={text2}
          color={color2}
          onTextChange={setText2}
          onColorChange={setColor2}
        />
        <HeadlineRow
          index={2}
          label="Derde woord"
          text={text3}
          color={color3}
          onTextChange={setText3}
          onColorChange={setColor3}
        />

        <div className="rounded-xl border border-border bg-muted/30 p-6 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Voorbeeld homepage
          </p>
          <p className="text-4xl font-black leading-[1.05] tracking-tight">
            <span className={heroHeadlineColorClass(color1, "hero")}>
              {text1 || DEFAULT_HERO_PILLAR_TEXTS[0]}
            </span>
            <br />
            <span className={heroHeadlineColorClass(color2, "hero")}>
              {text2 || DEFAULT_HERO_PILLAR_TEXTS[1]}
            </span>
            <br />
            <span className={heroHeadlineColorClass(color3, "hero")}>
              {text3 || DEFAULT_HERO_PILLAR_TEXTS[2]}
            </span>
          </p>
        </div>

        <Button onClick={handleSave} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Opslaan..." : "Opslaan"}
        </Button>
      </CardContent>
    </Card>
  );
}
