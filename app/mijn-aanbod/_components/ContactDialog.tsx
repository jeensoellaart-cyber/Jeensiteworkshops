"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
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
import { Send, ChevronDown, Copy, Check, ExternalLink } from "lucide-react";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

interface Service {
  _id: string;
  title: string;
  categories?: string[];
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
  const settings = useQuery(api.siteSettings.get);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [copied, setCopied] = useState(false);

  const sendMessage = useMutation(api.contactMessages.send);

  const whatsappNumber = settings?.whatsappNumber;
  const phone = settings?.phone;
  const displayNumber = phone || (whatsappNumber ? `+${whatsappNumber}` : null);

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
    setShowWhatsApp(false);
    setCopied(false);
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

  const isMobile = () => {
    if (typeof window === "undefined") return false;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  };

  const handleWhatsApp = () => {
    if (isMobile() && whatsappNumber) {
      window.open(`https://wa.me/${whatsappNumber}`, "_blank");
    } else {
      setShowWhatsApp(true);
    }
  };

  const handleCopy = async () => {
    if (!displayNumber) return;
    try {
      await navigator.clipboard.writeText(displayNumber);
      setCopied(true);
      toast.success("Telefoonnummer gekopieerd!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Kopiëren mislukt");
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

        {/* WhatsApp panel (shown when WhatsApp button is clicked on desktop) */}
        {showWhatsApp && displayNumber && (
          <div className="rounded-xl border border-[#25D366]/20 bg-[#25D366]/5 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-foreground flex-1">
                {displayNumber}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="gap-2 shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-green-500" />
                    Gekopieerd
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Kopieer
                  </>
                )}
              </Button>
            </div>
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-[#25D366] text-white font-bold text-sm hover:bg-[#20BD5A] transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Open in WhatsApp
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}

        <div className="space-y-4">
          {/* Service dropdown */}
          <div className="space-y-2">
            <Label>Betreft aanbod</Label>
            <div className="relative">
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full h-12 px-3 pr-10 rounded-lg border border-input bg-background text-base text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Geen specifiek aanbod</option>
                {services.map((service) => (
                  <option key={service._id} value={service.title}>
                    {service.title}
                    {service.categories && service.categories.length > 0 ? ` (${service.categories.join(", ")})` : ""}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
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

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          {/* Send message button (top) */}
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="gap-2 w-full"
            size="lg"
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

          {/* WhatsApp button (middle) */}
          {(whatsappNumber || phone) && (
            <Button
              type="button"
              onClick={handleWhatsApp}
              className="gap-2 bg-[#25D366] text-white hover:bg-[#20BD5A] w-full"
              size="lg"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </Button>
          )}

          {/* Cancel button (bottom) */}
          <Button
            variant="outline"
            onClick={() => {
              resetForm();
              onOpenChange(false);
            }}
            className="w-full"
          >
            Annuleren
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
