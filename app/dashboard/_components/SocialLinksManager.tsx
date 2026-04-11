"use client";

import { useState } from "react";
import { Preloaded, usePreloadedQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Share2, Plus, Pencil, Trash2, GripVertical } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const PLATFORM_OPTIONS = [
  "Instagram",
  "YouTube",
  "Facebook",
  "TikTok",
  "Twitter",
  "LinkedIn",
  "Website",
];

export function SocialLinksManager({
  preloadedSocialLinks,
}: {
  preloadedSocialLinks: Preloaded<typeof api.socialLinks.list>;
}) {
  const links = usePreloadedQuery(preloadedSocialLinks);
  const createLink = useMutation(api.socialLinks.create);
  const updateLink = useMutation(api.socialLinks.update);
  const removeLink = useMutation(api.socialLinks.remove);
  const reorderLinks = useMutation(api.socialLinks.reorder);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"socialLinks"> | null>(null);
  const [platform, setPlatform] = useState("");
  const [url, setUrl] = useState("");

  const openCreateDialog = () => {
    setEditingId(null);
    setPlatform("");
    setUrl("");
    setIsDialogOpen(true);
  };

  const openEditDialog = (link: {
    _id: Id<"socialLinks">;
    platform: string;
    url: string;
  }) => {
    setEditingId(link._id);
    setPlatform(link.platform);
    setUrl(link.url);
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!platform.trim() || !url.trim()) {
      toast.error("Vul alle velden in");
      return;
    }

    try {
      if (editingId) {
        await updateLink({
          id: editingId,
          platform: platform.trim(),
          url: url.trim(),
        });
        toast.success("Link bijgewerkt!");
      } else {
        const nextOrder = links.length > 0
          ? Math.max(...links.map((l) => l.order)) + 1
          : 0;
        await createLink({
          platform: platform.trim(),
          url: url.trim(),
          order: nextOrder,
        });
        toast.success("Link toegevoegd!");
      }
      setIsDialogOpen(false);
    } catch {
      toast.error("Fout bij opslaan");
    }
  };

  const handleDelete = async (id: Id<"socialLinks">) => {
    try {
      await removeLink({ id });
      toast.success("Link verwijderd!");
    } catch {
      toast.error("Fout bij verwijderen");
    }
  };

  const onDragEnd = async (result: { destination?: { index: number } | null; source: { index: number } }) => {
    if (!result.destination) return;
    const reordered = Array.from(links);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    const newIds = reordered.map((l) => l._id);
    try {
      await reorderLinks({ ids: newIds });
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
                <Share2 className="h-5 w-5 text-brand-gold" />
              </div>
              <div>
                <CardTitle>Social Media Links</CardTitle>
                <CardDescription>
                  Beheer je social media links die op de website worden getoond. Versleep om de volgorde te wijzigen.
                </CardDescription>
              </div>
            </div>
            <Button onClick={openCreateDialog} size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Toevoegen
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {links.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Share2 className="h-8 w-8 mx-auto mb-3 opacity-40" />
              <p>Nog geen social media links toegevoegd.</p>
              <p className="text-sm">Klik op &quot;Toevoegen&quot; om te beginnen.</p>
            </div>
          ) : (
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="social-links-list">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="space-y-2"
                  >
                    {links.map((link, index) => (
                      <Draggable
                        key={link._id}
                        draggableId={link._id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors group ${
                              snapshot.isDragging
                                ? "shadow-lg ring-2 ring-primary/20"
                                : ""
                            }`}
                          >
                            <div
                              {...provided.dragHandleProps}
                              className="cursor-grab active:cursor-grabbing"
                            >
                              <GripVertical className="h-4 w-4 text-muted-foreground/40 hover:text-muted-foreground" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm">{link.platform}</p>
                              <p className="text-xs text-muted-foreground truncate">
                                {link.url}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => openEditDialog(link)}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDelete(link._id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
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
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Link bewerken" : "Nieuwe link toevoegen"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Platform</Label>
              <div className="flex flex-wrap gap-2">
                {PLATFORM_OPTIONS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      platform === p
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card text-muted-foreground border-border hover:border-primary/50"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <Input
                placeholder="Of typ een ander platform..."
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="mt-2"
              />
            </div>
            <div className="space-y-2">
              <Label>URL</Label>
              <Input
                placeholder="https://instagram.com/jouwnaam"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuleren
            </Button>
            <Button onClick={handleSave}>
              {editingId ? "Bijwerken" : "Toevoegen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
