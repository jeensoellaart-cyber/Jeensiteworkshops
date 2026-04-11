"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Heart,
  Plus,
  Trash2,
  Pencil,
  UploadCloud,
  ImageIcon,
  X,
  ExternalLink,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export function CharityManager() {
  const charities = useQuery(api.charities.list) ?? [];
  const addCharity = useMutation(api.charities.add);
  const updateCharity = useMutation(api.charities.update);
  const removeCharity = useMutation(api.charities.remove);
  const generateUploadUrl = useMutation(api.charities.generateUploadUrl);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"charities"> | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [imageStorageId, setImageStorageId] = useState<Id<"_storage"> | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setName("");
    setDescription("");
    setUrl("");
    setImageStorageId(null);
    setEditingId(null);
    setDialogOpen(false);
  };

  const openAdd = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (charity: (typeof charities)[0]) => {
    setEditingId(charity._id);
    setName(charity.name);
    setDescription(charity.description || "");
    setUrl(charity.url || "");
    setImageStorageId(charity.imageStorageId ?? null);
    setDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Selecteer een afbeelding");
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
      if (storageId) {
        setImageStorageId(storageId);
        toast.success("Afbeelding geüpload!");
      }
    } catch {
      toast.error("Fout bij uploaden");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("Naam is verplicht");
      return;
    }
    setIsSaving(true);
    try {
      if (editingId) {
        await updateCharity({
          id: editingId,
          name: name.trim(),
          description: description.trim() || undefined,
          url: url.trim() || undefined,
          imageStorageId: imageStorageId ?? undefined,
        });
        toast.success("Goed doel bijgewerkt");
      } else {
        await addCharity({
          name: name.trim(),
          description: description.trim() || undefined,
          url: url.trim() || undefined,
          imageStorageId: imageStorageId ?? undefined,
        });
        toast.success("Goed doel toegevoegd");
      }
      resetForm();
    } catch {
      toast.error("Er ging iets mis");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: Id<"charities">) => {
    if (!confirm("Weet je zeker dat je dit goede doel wilt verwijderen?")) return;
    try {
      await removeCharity({ id });
      toast.success("Goed doel verwijderd");
    } catch {
      toast.error("Fout bij verwijderen");
    }
  };

  const currentImageUrl = editingId
    ? charities.find((c) => c._id === editingId)?.imageUrl
    : null;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center">
                <Heart className="h-5 w-5 text-rose-500" />
              </div>
              <div>
                <CardTitle>Goede Doelen</CardTitle>
                <CardDescription>
                  Beheer de goede doelen waar je een deel van je inkomsten aan doneert. Dit wordt getoond op de website.
                </CardDescription>
              </div>
            </div>
            <Button onClick={openAdd} size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Toevoegen
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {charities.length > 0 ? (
            <div className="space-y-3">
              {charities.map((charity) => (
                <div
                  key={charity._id}
                  className="flex items-start gap-3 p-4 rounded-xl border border-border bg-background hover:border-rose-500/20 transition-shadow"
                >
                  {charity.imageUrl && (
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={charity.imageUrl}
                        alt={charity.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => openEdit(charity)}
                  >
                    <h4 className="font-semibold text-foreground">
                      {charity.name}
                    </h4>
                    {charity.description && (
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                        {charity.description}
                      </p>
                    )}
                    {charity.url && (
                      <a
                        href={charity.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline mt-1 inline-flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="h-3 w-3" />
                        {charity.url}
                      </a>
                    )}
                  </div>

                  <div className="flex gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => openEdit(charity)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(charity._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Heart className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nog geen goede doelen toegevoegd</p>
              <p className="text-xs mt-1">
                Voeg een goed doel toe om op je website te laten zien dat je een deel van je inkomsten doneert.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => !open && resetForm()}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Goed doel bewerken" : "Nieuw goed doel"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Pas dit goede doel aan."
                : "Voeg een goed doel toe waar je aan doneert."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            <div className="space-y-2">
              <Label>Naam *</Label>
              <Input
                placeholder="bijv. Stichting Weeskinderen"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Beschrijving (optioneel)</Label>
              <Textarea
                placeholder="Vertel iets over dit goede doel en waarom je doneert..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Website URL (optioneel)</Label>
              <Input
                placeholder="bijv. https://www.goeddoel.nl"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Logo / Afbeelding (optioneel)
              </Label>

              {(imageStorageId && currentImageUrl) ? (
                <div className="relative w-40 h-28 rounded-lg overflow-hidden bg-muted border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentImageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImageStorageId(null)}
                    className="absolute top-1 right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center hover:bg-destructive/90"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-input bg-background hover:bg-muted cursor-pointer transition-colors"
                  >
                    {isUploading ? (
                      <span className="h-4 w-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                    ) : (
                      <UploadCloud className="h-4 w-4" />
                    )}
                    Afbeelding uploaden
                  </button>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>
              Annuleren
            </Button>
            <Button onClick={handleSubmit} disabled={isSaving}>
              {isSaving
                ? "Opslaan..."
                : editingId
                  ? "Opslaan"
                  : "Toevoegen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
