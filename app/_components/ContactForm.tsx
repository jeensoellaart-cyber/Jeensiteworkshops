"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Send, ChevronDown } from "lucide-react";
import { WhatsAppButton } from "./WhatsAppButton";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [service, setService] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sendMessage = useMutation(api.contactMessages.send);
  const services = useQuery(api.services.list) ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Vul alle velden in");
      return;
    }

    setIsSubmitting(true);
    try {
      await sendMessage({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        service: service || undefined,
      });
      toast.success(
        "Bericht verzonden! Je ontvangt ook een bevestiging per email."
      );
      setName("");
      setEmail("");
      setMessage("");
      setService("");
    } catch {
      toast.error("Er ging iets mis. Probeer het opnieuw.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-10 md:py-20 px-4 md:px-6 bg-gradient-to-b from-brand-warm/30 to-background"
    >
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6 md:mb-10">
          <p className="text-sm font-semibold text-brand-gold uppercase tracking-[0.2em] mb-3">
            Contact
          </p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-3">
            Neem contact op
          </h2>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Heb je een vraag of wil je samenwerken? Stuur een bericht!
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 bg-card rounded-2xl border border-border p-8 md:p-10 shadow-sm"
        >
          {/* Optional service dropdown */}
          {services.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="service" className="text-sm font-medium">
                Betreft aanbod
              </Label>
              <div className="relative">
                <select
                  id="service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full h-12 px-3 pr-10 rounded-xl border border-input bg-background text-base text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">Geen specifiek aanbod</option>
                  {services.map((svc) => (
                    <option key={svc._id} value={svc.title}>
                      {svc.title}
                      {svc.categories && svc.categories.length > 0 ? ` (${svc.categories.join(", ")})` : ""}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Naam
              </Label>
              <Input
                id="name"
                placeholder="Je naam"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="je@email.nl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message" className="text-sm font-medium">
              Bericht
            </Label>
            <Textarea
              id="message"
              placeholder="Schrijf je bericht hier..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={5}
              className="rounded-xl resize-none"
            />
          </div>

          {/* Mobile: Send button + small WhatsApp icon */}
          <div className="flex flex-row gap-3 items-stretch md:hidden">
            <Button
              type="submit"
              disabled={isSubmitting}
              size="lg"
              className="flex-1 h-13 rounded-xl text-base font-bold gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Verzenden...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  Verstuur bericht
                </span>
              )}
            </Button>

            <WhatsAppButton
              iconOnly
              size="lg"
              className="h-13 w-13 rounded-xl shrink-0"
            />
          </div>

          {/* Desktop: Two equal buttons side by side */}
          <div className="hidden md:flex flex-row gap-3 items-stretch">
            <Button
              type="submit"
              disabled={isSubmitting}
              size="lg"
              className="flex-1 h-13 rounded-xl text-base font-bold gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Verzenden...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  Verstuur bericht
                </span>
              )}
            </Button>

            <WhatsAppButton
              size="lg"
              className="flex-1 h-13 rounded-xl text-base font-bold"
            />
          </div>
        </form>
      </div>
    </section>
  );
}
