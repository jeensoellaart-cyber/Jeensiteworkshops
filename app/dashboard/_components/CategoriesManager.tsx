"use client";

import { useState } from "react";
import { Preloaded, usePreloadedQuery, useMutation } from "convex/react";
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
import { toast } from "sonner";
import { FolderOpen, Plus, Trash2, Pencil, X, Check } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export function CategoriesManager({
  preloadedCategories,
}: {
  preloadedCategories: Preloaded<typeof api.serviceCategories.list>;
}) {
  const categories = usePreloadedQuery(preloadedCategories);
  const addCategory = useMutation(api.serviceCategories.add);
  const updateCategory = useMutation(api.serviceCategories.update);
  const removeCategory = useMutation(api.serviceCategories.remove);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<Id<"serviceCategories"> | null>(
    null
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const resetForm = () => {
    setName("");
    setDescription("");
    setShowForm(false);
    setEditingId(null);
  };

  const startEdit = (cat: (typeof categories)[0]) => {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || "");
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("Naam is verplicht");
      return;
    }

    try {
      if (editingId) {
        await updateCategory({
          id: editingId,
          name: name.trim(),
          description: description.trim() || undefined,
        });
        toast.success("Categorie bijgewerkt");
      } else {
        await addCategory({
          name: name.trim(),
          description: description.trim() || undefined,
        });
        toast.success("Categorie toegevoegd");
      }
      resetForm();
    } catch {
      toast.error("Er ging iets mis");
    }
  };

  const handleDelete = async (id: Id<"serviceCategories">) => {
    if (
      !confirm(
        "Weet je zeker dat je deze categorie wilt verwijderen? Diensten met deze categorie behouden hun huidige categorie-naam."
      )
    )
      return;
    try {
      await removeCategory({ id });
      toast.success("Categorie verwijderd");
    } catch {
      toast.error("Fout bij verwijderen");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-brand-gold/10 flex items-center justify-center">
              <FolderOpen className="h-5 w-5 text-brand-gold" />
            </div>
            <div>
              <CardTitle>Categorieën</CardTitle>
              <CardDescription>
                Beheer je aanbod-categorieën (bijv. Film, Schrijven, Dans). Elke
                categorie kan een naam en beschrijving hebben die op de website
                worden getoond.
              </CardDescription>
            </div>
          </div>
          {!showForm && (
            <Button
              onClick={() => setShowForm(true)}
              size="sm"
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Toevoegen
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add/Edit form */}
        {showForm && (
          <div className="rounded-xl border border-border bg-muted/50 p-6 space-y-4">
            <h3 className="font-semibold text-foreground">
              {editingId ? "Categorie bewerken" : "Nieuwe categorie"}
            </h3>

            <div className="space-y-2">
              <Label>Naam *</Label>
              <Input
                placeholder="bijv. Film, Schrijven, Dans"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Beschrijving (optioneel)</Label>
              <Textarea
                placeholder="Beschrijf waar deze categorie over gaat..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                Deze beschrijving wordt getoond op de homepage en op de
                aanbod-pagina.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Button onClick={handleSubmit} size="sm" className="gap-2">
                <Check className="h-4 w-4" />
                {editingId ? "Opslaan" : "Toevoegen"}
              </Button>
              <Button
                onClick={resetForm}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Annuleren
              </Button>
            </div>
          </div>
        )}

        {/* Categories list */}
        {categories && categories.length > 0 ? (
          <div className="space-y-3">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="flex items-start justify-between gap-4 p-4 rounded-xl border border-border bg-background"
              >
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-foreground">{cat.name}</h4>
                  {cat.description && (
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                  {!cat.description && (
                    <p className="text-sm text-muted-foreground/50 mt-1 italic">
                      Geen beschrijving
                    </p>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => startEdit(cat)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(cat._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !showForm && (
            <div className="text-center py-12 text-muted-foreground">
              <FolderOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nog geen categorieën toegevoegd</p>
              <p className="text-xs mt-1">
                Voeg categorieën toe om je aanbod te organiseren.
              </p>
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}
