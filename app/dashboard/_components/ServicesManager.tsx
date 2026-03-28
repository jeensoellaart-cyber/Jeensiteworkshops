"use client";

import { useState, useCallback } from "react";
import {
  Preloaded,
  usePreloadedQuery,
  useMutation,
  useQuery,
} from "convex/react";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Briefcase,
  Plus,
  Trash2,
  Pencil,
  X,
  Check,
  ListPlus,
  ChevronDown,
  GripVertical,
  UploadCloud,
  ImageIcon,
  ArrowUpDown,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

type Feature = { title: string; description: string; duration?: string };

const PRICE_UNIT_OPTIONS = [
  { value: "per les", label: "Per les" },
  { value: "per uur", label: "Per uur" },
  { value: "per dag", label: "Per dag" },
  { value: "per sessie", label: "Per sessie" },
  { value: "per persoon", label: "Per persoon" },
  { value: "per groep", label: "Per groep" },
  { value: "per pakket", label: "Per pakket" },
  { value: "per workshop", label: "Per workshop" },
];

export function ServicesManager({
  preloadedServices,
}: {
  preloadedServices: Preloaded<typeof api.services.list>;
}) {
  const services = usePreloadedQuery(preloadedServices);
  const categories = useQuery(api.serviceCategories.list) ?? [];
  const addService = useMutation(api.services.add);
  const updateService = useMutation(api.services.update);
  const removeService = useMutation(api.services.remove);
  const reorderServices = useMutation(api.services.reorder);
  const removeImage = useMutation(api.services.removeImage);
  const generateUploadUrl = useMutation(api.services.generateUploadUrl);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"services"> | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");
  const [priceUnit, setPriceUnit] = useState("");
  const [features, setFeatures] = useState<Feature[]>([]);
  const [imageStorageIds, setImageStorageIds] = useState<Id<"_storage">[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("");
    setDuration("");
    setPrice("");
    setPriceUnit("");
    setFeatures([]);
    setImageStorageIds([]);
    setDialogOpen(false);
    setEditingId(null);
  };

  const openAdd = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (service: (typeof services)[0]) => {
    setEditingId(service._id);
    setTitle(service.title);
    setDescription(service.description || "");
    setCategory(service.category || "");
    setDuration(service.duration || "");
    setPrice(
      service.price !== undefined && service.price !== null
        ? String(service.price)
        : ""
    );
    setPriceUnit(service.priceUnit || "");
    setFeatures(
      service.features
        ? service.features.map((f) => ({
            title: f.title,
            description: f.description,
            duration: (f as any).duration || "",
          }))
        : []
    );
    setImageStorageIds(service.imageStorageIds || []);
    setDialogOpen(true);
  };

  const addFeature = () => {
    setFeatures((prev) => [...prev, { title: "", description: "", duration: "" }]);
  };

  const updateFeature = (
    index: number,
    field: keyof Feature,
    value: string
  ) => {
    setFeatures((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeFeature = (index: number) => {
    setFeatures((prev) => prev.filter((_, i) => i !== index));
  };

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files || e.target.files.length === 0) return;
      setUploadingImage(true);
      try {
        const file = e.target.files[0];
        const uploadUrl = await generateUploadUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });
        const { storageId } = await result.json();
        if (storageId) {
          setImageStorageIds((prev) => [...prev, storageId]);
          toast.success("Afbeelding geüpload!");
        }
      } catch {
        toast.error("Fout bij uploaden afbeelding");
      } finally {
        setUploadingImage(false);
        // Reset the input
        e.target.value = "";
      }
    },
    [generateUploadUrl]
  );

  const handleRemoveImage = (storageId: Id<"_storage">) => {
    setImageStorageIds((prev) => prev.filter((id) => id !== storageId));
    // If editing an existing service, also delete from storage
    if (editingId) {
      removeImage({ serviceId: editingId, storageId }).catch(() => {
        // Might fail if not saved yet — that's okay
      });
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Titel is verplicht");
      return;
    }

    try {
      const cleanFeatures = features
        .filter((f) => f.title.trim() || f.description.trim())
        .map((f) => ({
          title: f.title.trim(),
          description: f.description.trim(),
          ...(f.duration?.trim() ? { duration: f.duration.trim() } : {}),
        }));

      if (editingId) {
        await updateService({
          id: editingId,
          title: title.trim(),
          description: description.trim() || undefined,
          category: category || undefined,
          duration: duration.trim() || undefined,
          price: price.trim() ? parseFloat(price.trim()) : undefined,
          priceUnit: priceUnit || undefined,
          features: cleanFeatures.length > 0 ? cleanFeatures : undefined,
          imageStorageIds:
            imageStorageIds.length > 0 ? imageStorageIds : undefined,
        });
        toast.success("Dienst bijgewerkt");
      } else {
        await addService({
          title: title.trim(),
          description: description.trim() || undefined,
          category: category || undefined,
          duration: duration.trim() || undefined,
          price: price.trim() ? parseFloat(price.trim()) : undefined,
          priceUnit: priceUnit || undefined,
          features: cleanFeatures.length > 0 ? cleanFeatures : undefined,
          imageStorageIds:
            imageStorageIds.length > 0 ? imageStorageIds : undefined,
        });
        toast.success("Dienst toegevoegd");
      }
      resetForm();
    } catch {
      toast.error("Er ging iets mis");
    }
  };

  const handleDelete = async (id: Id<"services">) => {
    if (!confirm("Weet je zeker dat je deze dienst wilt verwijderen?")) return;
    try {
      await removeService({ id });
      toast.success("Dienst verwijderd");
    } catch {
      toast.error("Fout bij verwijderen");
    }
  };

  const onDragEnd = async (result: any) => {
    if (!result.destination) return;
    const sorted = getSortedServices();
    const reordered = Array.from(sorted);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    const newIds = reordered.map((s) => s._id);
    try {
      await reorderServices({ ids: newIds });
    } catch {
      toast.error("Fout bij herordenen");
    }
  };

  const getSortedServices = () => {
    if (!services) return [];
    const sorted = [...services];
    if (sortDirection === "desc") {
      sorted.reverse();
    }
    return sorted;
  };

  // Get image URLs for the current editing service
  const currentServiceImageUrls = editingId
    ? services.find((s) => s._id === editingId)?.imageUrls || []
    : [];

  const formContent = (
    <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
      <div className="space-y-2">
        <Label>Titel *</Label>
        <Input
          placeholder="bijv. Workshop Film - 5 lessen"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      {/* Category dropdown */}
      <div className="space-y-2">
        <Label>Categorie</Label>
        {categories.length > 0 ? (
          <div className="relative">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 px-3 pr-10 rounded-md border border-input bg-background text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Geen categorie</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>
        ) : (
          <div className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
            Geen categorieën gevonden. Maak eerst categorieën aan via het{" "}
            <strong>Categorieën</strong> tabblad.
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>Beschrijving (optioneel)</Label>
        <Textarea
          placeholder="Beschrijf je dienst..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />
      </div>

      {/* Images */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2">
          <ImageIcon className="h-4 w-4" />
          Afbeeldingen (optioneel)
        </Label>

        {/* Existing images preview */}
        {imageStorageIds.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {imageStorageIds.map((storageId, idx) => {
              // Try to get URL from the service's resolved imageUrls
              const url = currentServiceImageUrls[idx] || null;
              return (
                <div
                  key={storageId}
                  className="relative aspect-video rounded-lg overflow-hidden bg-muted border border-border"
                >
                  {url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={url}
                      alt={`Afbeelding ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                      <ImageIcon className="h-6 w-6" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(storageId)}
                    className="absolute top-1 right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center hover:bg-destructive/90"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div>
          <Input
            id="service-image-upload"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            disabled={uploadingImage}
          />
          <Label
            htmlFor="service-image-upload"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-input bg-background hover:bg-muted cursor-pointer transition-colors"
          >
            {uploadingImage ? (
              <span className="h-4 w-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            Afbeelding toevoegen
          </Label>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Duur (optioneel)</Label>
          <Input
            placeholder="bijv. 5 lessen, 1 dag"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Prijs (optioneel)</Label>
          <Input
            type="number"
            placeholder="bijv. 25"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Eenheid (optioneel)</Label>
          <div className="relative">
            <select
              value={priceUnit}
              onChange={(e) => setPriceUnit(e.target.value)}
              className="w-full h-10 px-3 pr-10 rounded-md border border-input bg-background text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Selecteer...</option>
              {PRICE_UNIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Features editor */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-2">
            <ListPlus className="h-4 w-4" />
            Features / Lessen (optioneel)
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addFeature}
            className="gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Feature toevoegen
          </Button>
        </div>

        {features.length > 0 && (
          <div className="space-y-3">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex gap-3 items-start p-3 rounded-lg border border-border bg-background"
              >
                <span className="text-xs font-bold text-muted-foreground bg-muted rounded-md px-2 py-1 mt-1 shrink-0">
                  {index + 1}
                </span>
                <div className="flex-1 space-y-2">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Feature titel (bijv. Les 1: Introductie)"
                      value={feature.title}
                      onChange={(e) =>
                        updateFeature(index, "title", e.target.value)
                      }
                      className="h-9 text-sm flex-1"
                    />
                    <Input
                      placeholder="Duur (bijv. 90 min)"
                      value={feature.duration || ""}
                      onChange={(e) =>
                        updateFeature(index, "duration", e.target.value)
                      }
                      className="h-9 text-sm w-32"
                    />
                  </div>
                  <Textarea
                    placeholder="Beschrijving van deze feature..."
                    value={feature.description}
                    onChange={(e) =>
                      updateFeature(index, "description", e.target.value)
                    }
                    rows={2}
                    className="text-sm"
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive shrink-0 mt-1"
                  onClick={() => removeFeature(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {features.length === 0 && (
          <p className="text-xs text-muted-foreground">
            Voeg features toe om lessen, onderdelen of extra details van je
            dienst te beschrijven.
          </p>
        )}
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
  );

  const sortedServices = getSortedServices();

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>Mijn Aanbod</CardTitle>
                <CardDescription>
                  Beheer je diensten en workshops. Sleep om de volgorde te wijzigen.
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setSortDirection((d) => (d === "asc" ? "desc" : "asc"))
                }
                className="gap-2"
              >
                <ArrowUpDown className="h-4 w-4" />
                {sortDirection === "asc" ? "Laag → Hoog" : "Hoog → Laag"}
              </Button>
              <Button onClick={openAdd} size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Toevoegen
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {sortedServices.length > 0 ? (
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="services-list">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-3"
                  >
                    {sortedServices.map((service, index) => (
                      <Draggable
                        key={service._id}
                        draggableId={service._id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`flex items-start gap-3 p-4 rounded-xl border border-border bg-background transition-shadow ${
                              snapshot.isDragging
                                ? "shadow-xl ring-2 ring-primary/20"
                                : "hover:border-primary/20"
                            }`}
                          >
                            {/* Drag handle */}
                            <div
                              {...provided.dragHandleProps}
                              className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
                            >
                              <GripVertical className="h-5 w-5" />
                            </div>

                            {/* Service thumbnail */}
                            {service.imageUrls &&
                              service.imageUrls.length > 0 && (
                                <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={service.imageUrls[0]}
                                    alt={service.title}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )}

                            {/* Content */}
                            <div
                              className="flex-1 min-w-0 cursor-pointer"
                              onClick={() => openEdit(service)}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                {service.category && (
                                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary">
                                    {service.category}
                                  </span>
                                )}
                                <span className="text-xs text-muted-foreground">
                                  #{service.order}
                                </span>
                              </div>
                              <h4 className="font-semibold text-foreground">
                                {service.title}
                              </h4>
                              {service.description && (
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                  {service.description}
                                </p>
                              )}
                              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
                                {service.price !== undefined &&
                                  service.price !== null && (
                                    <span>
                                      💰 €{service.price}
                                      {service.priceUnit
                                        ? ` ${service.priceUnit}`
                                        : ""}
                                    </span>
                                  )}
                                {service.features &&
                                  service.features.length > 0 && (
                                    <span>
                                      📋 {service.features.length} feature
                                      {service.features.length !== 1 ? "s" : ""}
                                    </span>
                                  )}
                                {service.imageUrls &&
                                  service.imageUrls.length > 0 && (
                                    <span>
                                      🖼️ {service.imageUrls.length} foto
                                      {service.imageUrls.length !== 1
                                        ? "&apos;s"
                                        : ""}
                                    </span>
                                  )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => openEdit(service)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                onClick={() => handleDelete(service._id)}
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
              <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nog geen diensten toegevoegd</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Dienst bewerken" : "Nieuwe dienst"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Pas de gegevens van deze dienst aan."
                : "Voeg een nieuwe dienst of workshop toe."}
            </DialogDescription>
          </DialogHeader>
          {formContent}
        </DialogContent>
      </Dialog>
    </>
  );
}
