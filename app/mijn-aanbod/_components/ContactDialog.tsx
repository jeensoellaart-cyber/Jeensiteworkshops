"use client";

import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Send, ChevronDown } from "lucide-react";

interface Service {
  _id: string;
  title: string;
  category?: string;
}

export function ContactDialog({
  open,
  onOpenChange,
  services,
  preselectedService,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  services: Service[];
  preselectedService: string | null;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sendMessage = useMutation(api.contactMessages.send);

  // Set preselected service when dialog opens
  useEffect(() => {
    if (open && preselectedService) {
      setSelectedService(preselectedService);
    }
  }, [open, preselectedService]);

  const resetForm = () => {
    setName("");
    setEmail("");
    setMessage("");
    setSelectedService("");
  };

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Vul alle verplichte velden in");
      return;
    }

    setIsSubmitting(true);
    try {
      await sendMessage({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        service: selectedService || undefined,
      });
      toast.success(
        "Bericht verzonden! Je ontvangt ook een bevestiging per email."
      );
      resetForm();
      onOpenChange(false);
    } catch {
      toast.error("Er ging iets mis. Probeer het opnieuw.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) resetForm();
        onOpenChange(isOpen);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Neem contact op</DialogTitle>
          <DialogDescription>
            Heb je een vraag over een van onze diensten? Stuur een bericht!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Service dropdown */}
          <div className="space-y-2">
            <Label>Betreft aanbod (optioneel)</Label>
            <div className="relative">
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full h-10 px-3 pr-10 rounded-md border border-input bg-background text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Geen specifiek aanbod</option>
                {services.map((service) => (
                  <option key={service._id} value={service.title}>
                    {service.title}
                    {service.category ? ` (${service.category})` : ""}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Naam *</Label>
              <Input
                placeholder="Je naam"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input
                type="email"
                placeholder="je@email.nl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Bericht *</Label>
            <Textarea
              placeholder="Schrijf je bericht hier..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              resetForm();
              onOpenChange(false);
            }}
          >
            Annuleren
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="gap-2"
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Verzenden...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Verstuur bericht
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
