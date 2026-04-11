"use client";

import { useState, useRef } from "react";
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
  Briefcase,
  Plus,
  Trash2,
  Pencil,
  GripVertical,
  UploadCloud,
  ImageIcon,
  X,
  Calendar,
  GraduationCap,
  ChevronDown,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const ERVARING_TYPES = [
  { value: "project", label: "Voltooid project" },
  { value: "opleiding", label: "Opleiding" },
];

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
  const generateUploadUrl = useMutation(api.ervaringen.generateUploadUrl);
  const removeImage = useMutation(api.ervaringen.removeImage);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"ervaringen"> | null>(null);
  const [activeTab, setActiveTab] = useState<"project" | "opleiding">("project");

  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState<string>("project");
  const [imageStorageId, setImageStorageId] = useState<Id<"_storage"> | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setTitle("");
    setOrganization("");
    setDescription("");
    setDate("");
    setType(activeTab);
    setImageStorageId(null);
    setEditingId(null);
    setDialogOpen(false);
  };

  const openAdd = () => {
    resetForm();
    setType(activeTab);
    setDialogOpen(true);
  };

  const openEdit = (ervaring: (typeof ervaringen)[0]) => {
    setEditingId(ervaring._id);
    setTitle(ervaring.title);
    setOrganization(ervaring.organization);
    setDescription(ervaring.description || "");
    setDate(ervaring.date || "");
    setType(ervaring.type || "project");
    setImageStorageId(ervaring.imageStorageId ?? null);
    setDialogOpen(true);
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

  const handleRemoveImage = () => {
    if (editingId && imageStorageId) {
      removeImage({ id: editingId }).catch(() => {});
    }
    setImageStorageId(null);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !organization.trim()) {
      toast.error("Titel en organisatie zijn verplicht");
      return;
    }
    setIsSaving(true);
    try {
      if (editingId) {
        await updateErvaring({
          id: editingId,
          title: title.trim(),
          organization: organization.trim(),
          description: description.trim() || undefined,
          date: date.trim() || undefined,
          imageStorageId: imageStorageId ?? undefined,
          type: type || undefined,
        });
        toast.success("Ervaring bijgewerkt");
      } else {
        await addErvaring({
          title: title.trim(),
          organization: organization.trim(),
          description: description.trim() || undefined,
          date: date.trim() || undefined,
          imageStorageId: imageStorageId ?? undefined,
          type: type || undefined,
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
    if (!confirm("Weet je zeker dat je dit wilt verwijderen?")) return;
    try {
      await removeErvaring({ id });
      toast.success("Verwijderd");
    } catch {
      toast.error("Fout bij verwijderen");
    }
  };

  const onDragEnd = async (result: any) => {
    if (!result.destination) return;
    const filtered = filteredErvaringen;
    const reordered = Array.from(filtered);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    const allIds = ervaringen.map((e) => e._id);
    const filteredIds = new Set(filtered.map((e) => e._id));
    const otherItems = ervaringen.filter((e) => !filteredIds.has(e._id));
    const newOrder = [...reordered, ...otherItems].map((e) => e._id);
    try {
      await reorderErvaringen({ ids: newOrder });
    } catch {
      toast.error("Fout bij herordenen");
    }
  };

  const currentImageUrl = editingId
    ? ervaringen.find((e) => e._id === editingId)?.imageUrl
    : null;

  const filteredErvaringen = ervaringen.filter(
    (e) => (e.type || "project") === activeTab
  );

  const projectCount = ervaringen.filter((e) => (e.type || "project") === "project").length;
  const opleidingCount = ervaringen.filter((e) => e.type === "opleiding").length;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-gold/10 flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-brand-gold" />
              </div>
              <div>
                <CardTitle>Ervaringen</CardTitle>
                <CardDescription>
                  Beheer je voltooide projecten en opleidingen.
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
          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setActiveTab("project")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                activeTab === "project"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5 inline mr-1.5" />
              Voltooide projecten ({projectCount})
            </button>
            <button
              onClick={() => setActiveTab("opleiding")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                activeTab === "opleiding"
                  ? "bg-brand-gold text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5 inline mr-1.5" />
              Opleidingen ({opleidingCount})
            </button>
          </div>

          {filteredErvaringen.length > 0 ? (
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="ervaringen-list">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-3"
                  >
                    {filteredErvaringen.map((ervaring, index) => (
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

                            {ervaring.imageUrl && (
                              <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={ervaring.imageUrl}
                                  alt={ervaring.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}

                            <div
                              className="flex-1 min-w-0 cursor-pointer"
                              onClick={() => openEdit(ervaring)}
                            >
                              <h4 className="font-semibold text-foreground">
                                {ervaring.title}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                {ervaring.organization}
                              </p>
                              {ervaring.date && (
                                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {ervaring.date}
                                </p>
                              )}
                              {ervaring.description && (
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                  {ervaring.description}
                                </p>
                              )}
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
            <div className="text-center py-12 text-muted-foreground">
              {activeTab === "project" ? (
                <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-30" />
              ) : (
                <GraduationCap className="h-12 w-12 mx-auto mb-3 opacity-30" />
              )}
              <p className="text-sm">
                {activeTab === "project"
                  ? "Nog geen voltooide projecten toegevoegd"
                  : "Nog geen opleidingen toegevoegd"}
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
              {editingId ? "Bewerken" : "Nieuwe toevoeging"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Pas deze ervaring aan."
                : type === "opleiding"
                  ? "Voeg een opleiding of certificering toe."
                  : "Voeg een voltooid project toe."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            {/* Type selector */}
            <div className="space-y-2">
              <Label>Type</Label>
              <div className="relative">
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full h-10 px-3 pr-10 rounded-md border border-input bg-background text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {ERVARING_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{type === "opleiding" ? "Opleiding / Certificering *" : "Projectnaam / Titel *"}</Label>
              <Input
                placeholder={type === "opleiding" ? "bijv. HBO Communicatie" : "bijv. Filmworkshop groep 7"}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>{type === "opleiding" ? "Instelling *" : "School / Organisatie *"}</Label>
              <Input
                placeholder={type === "opleiding" ? "bijv. Hogeschool Utrecht" : "bijv. Basisschool De Vlinder"}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Datum / Periode (optioneel)</Label>
              <Input
                placeholder="bijv. Maart 2024 of Sep 2023 - Jan 2024"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Beschrijving (optioneel)</Label>
              <Textarea
                placeholder={type === "opleiding" ? "Beschrijf je opleiding..." : "Beschrijf wat je hebt gedaan..."}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>

            {/* Image upload */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Foto (optioneel)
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
                    onClick={handleRemoveImage}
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
                    Foto uploaden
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
