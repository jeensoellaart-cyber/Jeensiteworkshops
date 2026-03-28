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
  Star,
  Plus,
  Trash2,
  Pencil,
  GripVertical,
  Quote,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export function ErvaringenManager({
  preloadedErvaringen,
}: {
  preloadedErvaringen: Preloaded<typeof api.ervaringen.list>;
}) {
  const ervaringen = usePreloadedQuery(preloadedErvaringen);
  const addErvaring = useMutation(api.ervaringen.add);
  const updateErvaring = useMutation(api.ervaringen.update);
  const removeErvaring = useMutation(api.ervaringen.remove);
  const reorderErvaringen = useMutation(api.ervaringen.reorder);
  const seedErvaringen = useMutation(api.ervaringen.seed);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"ervaringen"> | null>(null);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [text, setText] = useState("");
  const [rating, setRating] = useState<number>(5);
  const [isSaving, setIsSaving] = useState(false);

  const resetForm = () => {
    setName("");
    setRole("");
    setText("");
    setRating(5);
    setEditingId(null);
    setDialogOpen(false);
  };

  const openAdd = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (ervaring: (typeof ervaringen)[0]) => {
    setEditingId(ervaring._id);
    setName(ervaring.name);
    setRole(ervaring.role || "");
    setText(ervaring.text);
    setRating(ervaring.rating ?? 5);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!name.trim() || !text.trim()) {
      toast.error("Naam en tekst zijn verplicht");
      return;
    }
    setIsSaving(true);
    try {
      if (editingId) {
        await updateErvaring({
          id: editingId,
          name: name.trim(),
          role: role.trim() || undefined,
          text: text.trim(),
          rating: rating || undefined,
        });
        toast.success("Ervaring bijgewerkt");
      } else {
        await addErvaring({
          name: name.trim(),
          role: role.trim() || undefined,
          text: text.trim(),
          rating: rating || undefined,
        });
        toast.success("Ervaring toegevoegd");
      }
      resetForm();
    } catch {
      toast.error("Er ging iets mis");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: Id<"ervaringen">) => {
    if (!confirm("Weet je zeker dat je deze ervaring wilt verwijderen?")) return;
    try {
      await removeErvaring({ id });
      toast.success("Ervaring verwijderd");
    } catch {
      toast.error("Fout bij verwijderen");
    }
  };

  const onDragEnd = async (result: any) => {
    if (!result.destination) return;
    const reordered = Array.from(ervaringen);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    const newIds = reordered.map((e) => e._id);
    try {
      await reorderErvaringen({ ids: newIds });
    } catch {
      toast.error("Fout bij herordenen");
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-gold/10 flex items-center justify-center">
                <Quote className="h-5 w-5 text-brand-gold" />
              </div>
              <div>
                <CardTitle>Ervaringen</CardTitle>
                <CardDescription>
                  Beheer ervaringen en testimonials van klanten.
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
          {ervaringen && ervaringen.length > 0 ? (
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="ervaringen-list">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-3"
                  >
                    {ervaringen.map((ervaring, index) => (
                      <Draggable
                        key={ervaring._id}
                        draggableId={ervaring._id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`flex items-start gap-3 p-4 rounded-xl border border-border bg-background transition-shadow ${
                              snapshot.isDragging
                                ? "shadow-xl ring-2 ring-brand-gold/20"
                                : "hover:border-brand-gold/20"
                            }`}
                          >
                            <div
                              {...provided.dragHandleProps}
                              className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
                            >
                              <GripVertical className="h-5 w-5" />
                            </div>
                            <div
                              className="flex-1 min-w-0 cursor-pointer"
                              onClick={() => openEdit(ervaring)}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-foreground">
                                  {ervaring.name}
                                </h4>
                                {ervaring.rating && (
                                  <div className="flex">
                                    {Array.from({ length: ervaring.rating }).map(
                                      (_, i) => (
                                        <Star
                                          key={i}
                                          className="h-3.5 w-3.5 fill-brand-gold text-brand-gold"
                                        />
                                      )
                                    )}
                                  </div>
                                )}
                              </div>
                              {ervaring.role && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  {ervaring.role}
                                </p>
                              )}
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                &ldquo;{ervaring.text}&rdquo;
                              </p>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => openEdit(ervaring)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                onClick={() => handleDelete(ervaring._id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          ) : (
            <div className="text-center py-12 text-muted-foreground space-y-4">
              <Quote className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nog geen ervaringen toegevoegd</p>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    await seedErvaringen({});
                    toast.success("Voorbeelddata toegevoegd!");
                  } catch {
                    toast.error("Fout bij laden van voorbeelddata");
                  }
                }}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Voorbeelddata laden
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => !open && resetForm()}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Ervaring bewerken" : "Nieuwe ervaring"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Pas deze ervaring aan."
                : "Voeg een nieuwe ervaring of testimonial toe."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Naam *</Label>
              <Input
                placeholder="bijv. Mevrouw De Vries"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Rol / functie (optioneel)</Label>
              <Input
                placeholder="bijv. Leerkracht Basisschool De Vlinder"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Tekst / quote *</Label>
              <Textarea
                placeholder="Wat zeiden ze over jouw werk?"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Beoordeling (1-5 sterren)</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-0.5 cursor-pointer"
                  >
                    <Star
                      className={`h-6 w-6 transition-colors ${
                        star <= rating
                          ? "fill-brand-gold text-brand-gold"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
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
