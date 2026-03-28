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
import { Gem, Plus, Trash2, Pencil, X, Check } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export function PillarsManager({
  preloadedPillars,
}: {
  preloadedPillars: Preloaded<typeof api.pillars.list>;
}) {
  const pillars = usePreloadedQuery(preloadedPillars);
  const addPillar = useMutation(api.pillars.add);
  const updatePillar = useMutation(api.pillars.update);
  const removePillar = useMutation(api.pillars.remove);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<Id<"pillars"> | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const resetForm = () => {
    setName("");
    setDescription("");
    setShowForm(false);
    setEditingId(null);
  };

  const startEdit = (pillar: (typeof pillars)[0]) => {
    setEditingId(pillar._id);
    setName(pillar.name);
    setDescription(pillar.description);
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!name.trim() || !description.trim()) {
      toast.error("Naam en beschrijving zijn verplicht");
      return;
    }

    try {
      if (editingId) {
        await updatePillar({
          id: editingId,
          name: name.trim(),
          description: description.trim(),
        });
        toast.success("Pilaar bijgewerkt");
      } else {
        await addPillar({
          name: name.trim(),
          description: description.trim(),
        });
        toast.success("Pilaar toegevoegd");
      }
      resetForm();
    } catch {
      toast.error("Er ging iets mis");
    }
  };

  const handleDelete = async (id: Id<"pillars">) => {
    try {
      await removePillar({ id });
      toast.success("Pilaar verwijderd");
    } catch {
      toast.error("Fout bij verwijderen");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Gem className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Mijn Pilaren</CardTitle>
              <CardDescription>
                Je kernwaarden — bijv. Plezier, Zelfexpressie, Creëren.
                Elk met een naam en beschrijving.
              </CardDescription>
            </div>
          </div>
          {!showForm && (
            <Button onClick={() => setShowForm(true)} size="sm" className="gap-2">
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
              {editingId ? "Pilaar bewerken" : "Nieuwe pilaar"}
            </h3>

            <div className="space-y-2">
              <Label>Naam *</Label>
              <Input
                placeholder="bijv. Plezier"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Beschrijving *</Label>
              <Textarea
                placeholder="Beschrijf deze waarde..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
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

        {/* Pillars list */}
        {pillars && pillars.length > 0 ? (
          <div className="space-y-3">
            {pillars.map((pillar) => (
              <div
                key={pillar._id}
                className="flex items-start justify-between gap-4 p-4 rounded-xl border border-border bg-background"
              >
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-foreground">
                    {pillar.name}
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {pillar.description}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => startEdit(pillar)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(pillar._id)}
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
              <Gem className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nog geen pilaren toegevoegd</p>
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}
