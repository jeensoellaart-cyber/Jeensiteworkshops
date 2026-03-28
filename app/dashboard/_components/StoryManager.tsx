"use client";

import { useState } from "react";
import { Preloaded, usePreloadedQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { BookOpen, Plus, Pencil, Trash2, Save, GripVertical } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

type StorySection = {
  _id: Id<"storySections">;
  text: string;
  fontSize?: string;
  fontWeight?: string;
  textAlign?: string;
  order: number;
};

const FONT_SIZES = [
  { value: "sm", label: "Klein" },
  { value: "base", label: "Normaal" },
  { value: "lg", label: "Groot" },
  { value: "xl", label: "Extra groot" },
  { value: "2xl", label: "Zeer groot" },
];

const FONT_WEIGHTS = [
  { value: "normal", label: "Normaal" },
  { value: "medium", label: "Medium" },
  { value: "semibold", label: "Semi-vet" },
  { value: "bold", label: "Vet" },
  { value: "extrabold", label: "Extra vet" },
];

const TEXT_ALIGNS = [
  { value: "left", label: "Links" },
  { value: "center", label: "Midden" },
  { value: "right", label: "Rechts" },
];

export function StoryManager({
  preloadedMyStory,
  preloadedStorySections,
}: {
  preloadedMyStory: Preloaded<typeof api.myStory.get>;
  preloadedStorySections: Preloaded<typeof api.storySections.list>;
}) {
  const story = usePreloadedQuery(preloadedMyStory);
  const sections = usePreloadedQuery(preloadedStorySections);
  const addSection = useMutation(api.storySections.add);
  const updateSection = useMutation(api.storySections.update);
  const removeSection = useMutation(api.storySections.remove);
  const reorderSections = useMutation(api.storySections.reorder);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<StorySection | null>(null);
  const [formText, setFormText] = useState("");
  const [formFontSize, setFormFontSize] = useState("base");
  const [formFontWeight, setFormFontWeight] = useState("normal");
  const [formTextAlign, setFormTextAlign] = useState("center");
  const [isSaving, setIsSaving] = useState(false);

  const openAddDialog = () => {
    setEditingSection(null);
    setFormText("");
    setFormFontSize("base");
    setFormFontWeight("normal");
    setFormTextAlign("center");
    setDialogOpen(true);
  };

  const openEditDialog = (section: StorySection) => {
    setEditingSection(section);
    setFormText(section.text);
    setFormFontSize(section.fontSize || "base");
    setFormFontWeight(section.fontWeight || "normal");
    setFormTextAlign(section.textAlign || "center");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formText.trim()) {
      toast.error("Tekst mag niet leeg zijn");
      return;
    }
    setIsSaving(true);
    try {
      if (editingSection) {
        await updateSection({
          id: editingSection._id,
          text: formText.trim(),
          fontSize: formFontSize,
          fontWeight: formFontWeight,
          textAlign: formTextAlign,
        });
        toast.success("Sectie bijgewerkt!");
      } else {
        await addSection({
          text: formText.trim(),
          fontSize: formFontSize,
          fontWeight: formFontWeight,
          textAlign: formTextAlign,
        });
        toast.success("Sectie toegevoegd!");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Er ging iets mis");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: Id<"storySections">) => {
    if (!confirm("Weet je zeker dat je deze sectie wilt verwijderen?")) return;
    try {
      await removeSection({ id });
      toast.success("Sectie verwijderd");
    } catch {
      toast.error("Er ging iets mis");
    }
  };

  const onDragEnd = async (result: { destination: { index: number } | null; source: { index: number } }) => {
    if (!result.destination) return;
    const reordered = Array.from(sections);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    const newIds = reordered.map((s) => s._id);
    try {
      await reorderSections({ ids: newIds });
    } catch {
      toast.error("Fout bij herordenen");
    }
  };

  // Font size preview class
  const getFontSizeClass = (size: string) => {
    switch (size) {
      case "sm": return "text-sm";
      case "base": return "text-base";
      case "lg": return "text-lg";
      case "xl": return "text-xl";
      case "2xl": return "text-2xl";
      default: return "text-base";
    }
  };

  const getFontWeightClass = (weight: string) => {
    switch (weight) {
      case "normal": return "font-normal";
      case "medium": return "font-medium";
      case "semibold": return "font-semibold";
      case "bold": return "font-bold";
      case "extrabold": return "font-extrabold";
      default: return "font-normal";
    }
  };

  const getTextAlignClass = (align: string) => {
    switch (align) {
      case "left": return "text-left";
      case "center": return "text-center";
      case "right": return "text-right";
      default: return "text-center";
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-gold/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-brand-gold" />
              </div>
              <div>
                <CardTitle>Mijn Verhaal</CardTitle>
                <CardDescription>
                  Beheer de secties van je verhaal. Elke sectie wordt als een apart
                  blok op de homepage getoond.
                </CardDescription>
              </div>
            </div>
            <Button onClick={openAddDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              Sectie toevoegen
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {sections.length === 0 && !story?.text && (
            <div className="text-center py-8 text-muted-foreground">
              <p>Nog geen secties. Klik op &quot;Sectie toevoegen&quot; om te beginnen.</p>
            </div>
          )}

          {/* Show legacy text if no sections exist yet */}
          {sections.length === 0 && story?.text && (
            <div className="rounded-xl border border-dashed border-border p-6 bg-muted/30">
              <p className="text-xs text-muted-foreground mb-2 font-semibold uppercase tracking-wider">
                Oud formaat (wordt niet meer getoond als je secties toevoegt)
              </p>
              <p className="text-muted-foreground text-sm line-clamp-4">
                {story.text}
              </p>
            </div>
          )}

          {/* Story sections with drag and drop */}
          {sections.length > 0 && (
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="story-sections-list">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-3"
                  >
                    {sections.map((section, index) => (
                      <Draggable
                        key={section._id}
                        draggableId={section._id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`group rounded-xl border border-border bg-card p-5 transition-all ${
                              snapshot.isDragging
                                ? "shadow-xl ring-2 ring-brand-gold/20"
                                : "hover:shadow-sm hover:border-brand-gold/20"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                {...provided.dragHandleProps}
                                className="pt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
                              >
                                <GripVertical className="h-5 w-5" />
                              </div>
                              <div
                                className="flex-1 min-w-0 cursor-pointer"
                                onClick={() => openEditDialog(section as StorySection)}
                              >
                                {/* Preview of the section text */}
                                <p
                                  className={`text-foreground leading-relaxed line-clamp-3 ${getFontSizeClass(section.fontSize || "base")} ${getFontWeightClass(section.fontWeight || "normal")} ${getTextAlignClass(section.textAlign || "center")}`}
                                >
                                  {section.text}
                                </p>
                                <div className="mt-2 flex gap-2 text-xs text-muted-foreground">
                                  <span className="px-2 py-0.5 rounded bg-muted">
                                    {FONT_SIZES.find((f) => f.value === (section.fontSize || "base"))?.label || "Normaal"}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-muted">
                                    {FONT_WEIGHTS.find((f) => f.value === (section.fontWeight || "normal"))?.label || "Normaal"}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-muted">
                                    {TEXT_ALIGNS.find((f) => f.value === (section.textAlign || "center"))?.label || "Midden"}
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-1 shrink-0">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openEditDialog(section as StorySection)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDelete(section._id)}
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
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
          )}
        </CardContent>
      </Card>

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingSection ? "Sectie bewerken" : "Nieuwe sectie"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label>Tekst</Label>
              <Textarea
                placeholder="Schrijf hier de tekst voor deze sectie..."
                value={formText}
                onChange={(e) => setFormText(e.target.value)}
                rows={6}
                className="resize-y min-h-[120px]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Lettergrootte</Label>
                <Select value={formFontSize} onValueChange={setFormFontSize}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONT_SIZES.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Dikte</Label>
                <Select value={formFontWeight} onValueChange={setFormFontWeight}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONT_WEIGHTS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Uitlijning</Label>
                <Select value={formTextAlign} onValueChange={setFormTextAlign}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TEXT_ALIGNS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Live preview */}
            <div className="rounded-xl border border-dashed border-border p-4 bg-muted/20">
              <p className="text-xs text-muted-foreground mb-2 font-semibold uppercase tracking-wider">
                Voorbeeld
              </p>
              <p
                className={`text-foreground leading-relaxed ${getFontSizeClass(formFontSize)} ${getFontWeightClass(formFontWeight)} ${getTextAlignClass(formTextAlign)}`}
              >
                {formText || "Typ tekst hierboven voor een voorbeeld..."}
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Annuleren
              </Button>
              <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                <Save className="h-4 w-4" />
                {isSaving ? "Opslaan..." : "Opslaan"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
