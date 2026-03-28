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
import { ImagePlus, Trash2, Upload, Pencil, Check, X } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export function GalleryManager({
  preloadedGalleryImages,
}: {
  preloadedGalleryImages: Preloaded<typeof api.galleryImages.list>;
}) {
  const images = usePreloadedQuery(preloadedGalleryImages);
  const generateUploadUrl = useMutation(api.galleryImages.generateUploadUrl);
  const addImage = useMutation(api.galleryImages.add);
  const removeImage = useMutation(api.galleryImages.remove);
  const updateAlt = useMutation(api.galleryImages.updateAlt);

  const [isUploading, setIsUploading] = useState(false);
  const [editingId, setEditingId] = useState<Id<"galleryImages"> | null>(null);
  const [editAlt, setEditAlt] = useState("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        const uploadUrl = await generateUploadUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });
        const { storageId } = await result.json();
        await addImage({
          storageId,
          alt: file.name.replace(/\.[^.]+$/, ""),
        });
      }
      toast.success(
        files.length === 1
          ? "Afbeelding geüpload!"
          : `${files.length} afbeeldingen geüpload!`
      );
    } catch {
      toast.error("Fout bij uploaden");
    } finally {
      setIsUploading(false);
      // Reset input
      e.target.value = "";
    }
  };

  const handleDelete = async (id: Id<"galleryImages">) => {
    try {
      await removeImage({ id });
      toast.success("Afbeelding verwijderd");
    } catch {
      toast.error("Fout bij verwijderen");
    }
  };

  const handleSaveAlt = async (id: Id<"galleryImages">) => {
    try {
      await updateAlt({ id, alt: editAlt });
      toast.success("Beschrijving opgeslagen");
      setEditingId(null);
    } catch {
      toast.error("Fout bij opslaan");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand-gold/10 flex items-center justify-center">
            <ImagePlus className="h-5 w-5 text-brand-gold" />
          </div>
          <div>
            <CardTitle>Foto Galerij</CardTitle>
            <CardDescription>
              Upload foto&apos;s die op de homepagina worden getoond. Je kunt
              meerdere foto&apos;s tegelijk uploaden.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload area */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Afbeeldingen uploaden
          </Label>
          <div className="relative">
            <label
              htmlFor="gallery-upload"
              className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-brand-gold/50 hover:bg-brand-gold/5 transition-all duration-300"
            >
              <ImagePlus className="h-8 w-8 text-muted-foreground mb-2" />
              <span className="text-sm text-muted-foreground font-medium">
                {isUploading
                  ? "Uploaden..."
                  : "Klik om afbeeldingen te kiezen"}
              </span>
              <span className="text-xs text-muted-foreground mt-1">
                PNG, JPG, WEBP (meerdere mogelijk)
              </span>
            </label>
            <input
              id="gallery-upload"
              type="file"
              accept="image/*"
              multiple
              onChange={handleUpload}
              disabled={isUploading}
              className="sr-only"
            />
          </div>
          {isUploading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Uploaden...
            </div>
          )}
        </div>

        {/* Image grid */}
        {images && images.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((image) => (
              <div
                key={image._id}
                className="group relative aspect-square rounded-xl overflow-hidden border border-border bg-muted"
              >
                {image.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image.url}
                    alt={image.alt || "Gallery image"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                    Laden...
                  </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-2 p-3">
                  {editingId === image._id ? (
                    <div className="w-full space-y-2">
                      <Input
                        value={editAlt}
                        onChange={(e) => setEditAlt(e.target.value)}
                        placeholder="Beschrijving..."
                        className="h-8 text-xs bg-white/90 text-black"
                      />
                      <div className="flex gap-1 justify-center">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-7 px-2"
                          onClick={() => handleSaveAlt(image._id)}
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-7 px-2"
                          onClick={() => setEditingId(null)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {image.alt && (
                        <p className="text-white text-xs text-center truncate w-full">
                          {image.alt}
                        </p>
                      )}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-8 px-3 text-xs"
                          onClick={() => {
                            setEditingId(image._id);
                            setEditAlt(image.alt || "");
                          }}
                        >
                          <Pencil className="h-3 w-3 mr-1" />
                          Bewerk
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-8 px-3 text-xs"
                          onClick={() => handleDelete(image._id)}
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          Verwijder
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <ImagePlus className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Nog geen afbeeldingen geüpload</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
