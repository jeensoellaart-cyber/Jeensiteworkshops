"use client";

import { useState } from "react";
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
import { Film, Upload, Link, Save } from "lucide-react";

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

export function VideoManager({
  preloadedSettings,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
}) {
  const settings = usePreloadedQuery(preloadedSettings);
  const upsertSettings = useMutation(api.siteSettings.upsert);
  const generateUploadUrl = useMutation(api.siteSettings.generateUploadUrl);

  const [videoUrl, setVideoUrl] = useState(settings?.heroVideoUrl ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleSaveUrl = async () => {
    setIsSaving(true);
    try {
      await upsertSettings({
        heroVideoUrl: videoUrl.trim() || undefined,
        heroVideoStorageId: undefined,
      });
      toast.success("Video URL opgeslagen!");
    } catch {
      toast.error("Fout bij opslaan");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();

      await upsertSettings({
        heroVideoUrl: undefined,
        heroVideoStorageId: storageId,
      });
      setVideoUrl("");
      toast.success("Video geüpload!");
    } catch {
      toast.error("Fout bij uploaden");
    } finally {
      setIsUploading(false);
    }
  };

  // Determine what to preview
  const currentUrl = settings?.heroVideoUrl ?? null;
  const currentFileUrl = settings?.heroVideoFileUrl ?? null;
  const ytId = currentUrl ? getYouTubeId(currentUrl) : null;
  const vimeoId = currentUrl ? getVimeoId(currentUrl) : null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Film className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Hero Video</CardTitle>
            <CardDescription>
              Beheer de video op de homepagina. Gebruik een YouTube/Vimeo link of
              upload een bestand.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current video preview */}
        {(currentUrl || currentFileUrl) && (
          <div className="rounded-xl border border-border overflow-hidden aspect-video bg-muted">
            {ytId ? (
              <iframe
                src={`https://www.youtube.com/embed/${ytId}`}
                className="w-full h-full"
                allow="encrypted-media; fullscreen"
                allowFullScreen
                title="Video preview"
              />
            ) : vimeoId ? (
              <iframe
                src={`https://player.vimeo.com/video/${vimeoId}`}
                className="w-full h-full"
                allow="fullscreen"
                allowFullScreen
                title="Video preview"
              />
            ) : currentFileUrl ? (
              <video
                src={currentFileUrl}
                className="w-full h-full object-cover"
                controls
              />
            ) : currentUrl ? (
              <video
                src={currentUrl}
                className="w-full h-full object-cover"
                controls
              />
            ) : null}
          </div>
        )}

        {/* URL input */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Link className="h-4 w-4" />
            Video URL (YouTube, Vimeo, of directe link)
          </Label>
          <div className="flex gap-2">
            <Input
              placeholder="https://youtube.com/watch?v=..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
            <Button
              onClick={handleSaveUrl}
              disabled={isSaving}
              className="gap-2 shrink-0"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Opslaan..." : "Opslaan"}
            </Button>
          </div>
        </div>

        {/* File upload */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Of upload een videobestand
          </Label>
          <div className="relative">
            <input
              type="file"
              accept="video/*"
              onChange={handleFileUpload}
              disabled={isUploading}
              className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 file:cursor-pointer cursor-pointer"
            />
            {isUploading && (
              <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                Uploaden...
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
