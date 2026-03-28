"use client";

import { useState, useEffect, useRef } from "react";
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
import { Settings, Save, Upload, Trash2, ImageIcon } from "lucide-react";

export function SiteSettingsManager({
  preloadedSettings,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
}) {
  const settings = usePreloadedQuery(preloadedSettings);
  const upsertSettings = useMutation(api.siteSettings.upsert);
  const removeLogo = useMutation(api.siteSettings.removeLogo);
  const generateUploadUrl = useMutation(api.siteSettings.generateUploadUrl);

  const [siteName, setSiteName] = useState(settings?.siteName || "");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (settings?.siteName !== undefined) {
      setSiteName(settings.siteName || "");
    }
  }, [settings?.siteName]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await upsertSettings({
        siteName: siteName.trim() || undefined,
      });
      toast.success("Site instellingen opgeslagen!");
    } catch {
      toast.error("Fout bij opslaan van instellingen");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Selecteer een afbeelding (PNG, JPG, SVG, etc.)");
      return;
    }

    setIsUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();
      await upsertSettings({ logoStorageId: storageId });
      toast.success("Logo geüpload!");
    } catch {
      toast.error("Fout bij uploaden van logo");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveLogo = async () => {
    try {
      await removeLogo();
      toast.success("Logo verwijderd");
    } catch {
      toast.error("Fout bij verwijderen van logo");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand-gold/10 flex items-center justify-center">
            <Settings className="h-5 w-5 text-brand-gold" />
          </div>
          <div>
            <CardTitle>Algemene Instellingen</CardTitle>
            <CardDescription>
              Beheer de naam en het logo van je website.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Site Name */}
        <div className="space-y-3">
          <Label htmlFor="siteName">Website Naam</Label>
          <p className="text-xs text-muted-foreground">
            Deze naam wordt getoond in de navigatiebalk en footer van je website.
          </p>
          <div className="flex gap-3">
            <Input
              id="siteName"
              placeholder="Bijv. Jane Sulaert"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="max-w-sm"
            />
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="gap-2 shrink-0"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Opslaan..." : "Opslaan"}
            </Button>
          </div>
        </div>

        {/* Logo Upload */}
        <div className="space-y-3">
          <Label>Logo / Symbool</Label>
          <p className="text-xs text-muted-foreground">
            Upload een logo of symbool dat linksboven in de navigatiebalk wordt
            getoond naast je naam.
          </p>

          {/* Current logo preview */}
          {settings?.logoUrl ? (
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl border border-border bg-muted flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.logoUrl}
                  alt="Huidig logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Vervangen
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveLogo}
                  className="gap-2 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  Verwijderen
                </Button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full max-w-sm border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-primary/30 hover:bg-muted/50 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  {isUploading ? "Uploaden..." : "Klik om een logo te uploaden"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  PNG, JPG, SVG of WebP
                </p>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="hidden"
          />
        </div>
      </CardContent>
    </Card>
  );
}
