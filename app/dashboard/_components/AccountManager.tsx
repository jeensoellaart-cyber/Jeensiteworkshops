"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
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
import { User, Save, Upload, Camera } from "lucide-react";

export function AccountManager() {
  const profile = useQuery(api.userRoles.getProfile);
  const updateProfile = useMutation(api.userRoles.updateProfile);
  const generateUploadUrl = useMutation(api.userRoles.generateProfileUploadUrl);

  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
    }
  }, [profile]);

  const handleSaveName = async () => {
    setIsSaving(true);
    try {
      await updateProfile({ name: name.trim() || undefined });
      toast.success("Profiel bijgewerkt!");
    } catch {
      toast.error("Fout bij opslaan");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Selecteer een afbeelding (PNG, JPG, etc.)");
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
      await updateProfile({ imageStorageId: storageId });
      toast.success("Profielfoto geüpload!");
    } catch {
      toast.error("Fout bij uploaden van foto");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (!profile) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Profiel laden...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Mijn Account</CardTitle>
            <CardDescription>
              Beheer je profielgegevens en profielfoto.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Profile Picture */}
        <div className="space-y-3">
          <Label>Profielfoto</Label>
          <div className="flex items-center gap-5">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-border">
                {profile.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.image}
                    alt="Profielfoto"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-primary">
                    {(profile.name || profile.email || "U").charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Camera className="h-5 w-5 text-white" />
              </button>
            </div>
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="gap-2"
              >
                <Upload className="h-4 w-4" />
                {isUploading ? "Uploaden..." : "Foto wijzigen"}
              </Button>
              <p className="text-xs text-muted-foreground mt-1.5">
                JPG, PNG of WebP. Max 5MB.
              </p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>

        {/* Name */}
        <div className="space-y-3">
          <Label htmlFor="profileName">Naam</Label>
          <div className="flex gap-3">
            <Input
              id="profileName"
              placeholder="Je naam"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="max-w-sm"
            />
            <Button
              onClick={handleSaveName}
              disabled={isSaving}
              className="gap-2 shrink-0"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Opslaan..." : "Opslaan"}
            </Button>
          </div>
        </div>

        {/* Email (read-only) */}
        <div className="space-y-3">
          <Label>E-mailadres</Label>
          <p className="text-xs text-muted-foreground">
            Je e-mailadres is gekoppeld aan je account en kan niet worden gewijzigd.
          </p>
          <Input
            value={profile.email || "Geen e-mail"}
            disabled
            className="max-w-sm bg-muted"
          />
        </div>
      </CardContent>
    </Card>
  );
}
