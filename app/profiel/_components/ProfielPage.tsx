"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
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
import { User, Save, Upload, Camera, LogOut, ArrowLeft } from "lucide-react";

export function ProfielPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const profile = useQuery(
    api.userRoles.getProfile,
    isAuthenticated ? {} : "skip"
  );
  const updateProfile = useMutation(api.userRoles.updateProfile);
  const generateUploadUrl = useMutation(
    api.userRoles.generateProfileUploadUrl
  );
  const { signOut } = useAuthActions();
  const router = useRouter();

  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
    }
  }, [profile]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Laden...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
            <User className="h-8 w-8 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Niet ingelogd
          </h1>
          <p className="text-muted-foreground">
            Log in om je profiel te bekijken en bewerken.
          </p>
          <Button onClick={() => router.push("/dashboard")}>Inloggen</Button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Profiel laden...</span>
        </div>
      </div>
    );
  }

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

  return (
    <div className="py-16 md:py-24 px-4 md:px-6 min-h-[60vh]">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/")}
            className="shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground">
            Mijn Profiel
          </h1>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>Profielgegevens</CardTitle>
                <CardDescription>
                  Beheer je naam en profielfoto.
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
                        {(profile.name || profile.email || "U")
                          .charAt(0)
                          .toUpperCase()}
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
                  className="flex-1"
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
                Je e-mailadres is gekoppeld aan je account en kan niet worden
                gewijzigd.
              </p>
              <Input
                value={profile.email || "Geen e-mail"}
                disabled
                className="bg-muted"
              />
            </div>

            {/* Sign out */}
            <Button
              variant="outline"
              className="gap-2 text-destructive hover:text-destructive"
              onClick={() => void signOut()}
            >
              <LogOut className="h-4 w-4" />
              Uitloggen
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
