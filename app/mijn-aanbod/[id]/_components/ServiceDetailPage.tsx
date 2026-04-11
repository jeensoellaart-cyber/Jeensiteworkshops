"use client";

import { useState } from "react";
import { Preloaded, usePreloadedQuery, useMutation, useQuery, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  CheckCircle2,
  Star,
  ArrowLeft,
  Mail,
  Send,
  LogIn,
  Target,
  MapPin,
  GraduationCap,
  Info,
} from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ContactDialog } from "../../_components/ContactDialog";

function getCategoryColor(categories?: string[]) {
  if (!categories || categories.length === 0) return "primary";
  const lower = categories[0].toLowerCase();
  if (lower.includes("film")) return "primary";
  if (lower.includes("schrij")) return "brand-gold";
  return "primary";
}

export function ServiceDetailPage({
  preloadedService,
}: {
  preloadedService: Preloaded<typeof api.services.getById>;
}) {
  const service = usePreloadedQuery(preloadedService);
  const allServices = useQuery(api.services.list) ?? [];
  const [contactDialogOpen, setContactDialogOpen] = useState(false);

  if (!service) {
    return (
      <section className="flex-1 py-24 px-6 min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">
            Dienst niet gevonden
          </h1>
          <Link
            href="/mijn-aanbod"
            className="inline-flex items-center gap-2 text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Terug naar mijn aanbod
          </Link>
        </div>
      </section>
    );
  }

  const color = getCategoryColor(service.categories);
  const hasImages = service.imageUrls && service.imageUrls.length > 0;
  const backHref = service.categories && service.categories.length > 0
    ? `/mijn-aanbod?categorie=${encodeURIComponent(service.categories[0])}`
    : "/mijn-aanbod";

  return (
    <>
      <section className="flex-1 py-24 px-6 bg-background min-h-screen relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-[500px] h-[500px] rounded-full bg-brand-gold/8 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[80px] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Terug naar aanbod
          </Link>

          {/* Service Header */}
          <div className="mb-10">
            <div className="flex items-center gap-2 flex-wrap mb-4">
              {service.categories && service.categories.map((cat) => (
                <span
                  key={cat}
                  className={`inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
                    cat.toLowerCase().includes("film")
                      ? "bg-primary/10 text-primary"
                      : cat.toLowerCase().includes("schrij")
                        ? "bg-brand-gold/15 text-brand-gold"
                        : "bg-primary/10 text-primary"
                  }`}
                >
                  {cat}
                </span>
              ))}
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-foreground mb-4">
              {service.title}
            </h1>

            {service.description && (
              <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl">
                {service.description}
              </p>
            )}
          </div>

          {/* Images */}
          {hasImages && (
            <div
              className={`grid gap-3 mb-12 ${
                service.imageUrls.length === 1
                  ? "grid-cols-1"
                  : "grid-cols-1 md:grid-cols-2"
              }`}
            >
              {service.imageUrls.map((url, idx) => (
                <div
                  key={idx}
                  className="aspect-[16/10] rounded-2xl overflow-hidden bg-muted border border-border"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`${service.title} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Features / Lessons */}
          {service.features && service.features.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-6 flex-wrap">
                <h2 className="text-2xl font-extrabold text-foreground">
                  Inhoud
                </h2>
                {service.customizable && (
                  <span className="group relative inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 cursor-help">
                    <Info className="h-3 w-3" />
                    Aanpasbaar op aanvraag
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-lg bg-foreground text-background text-xs font-normal whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg z-10">
                      Dit aanbod is flexibel en kan op aanvraag aangepast worden aan jouw wensen.
                    </span>
                  </span>
                )}
              </div>
              <div className="space-y-4">
                {service.features.map((feature, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-4 p-5 rounded-xl border transition-all ${
                      color === "primary"
                        ? "border-primary/10 bg-primary/[0.03] hover:border-primary/20"
                        : "border-brand-gold/10 bg-brand-gold/[0.03] hover:border-brand-gold/20"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold ${
                        color === "primary"
                          ? "bg-primary/10 text-primary"
                          : "bg-brand-gold/10 text-brand-gold"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        {feature.title && (
                          <span className="font-bold text-foreground">
                            {feature.title}
                          </span>
                        )}
                        {feature.duration && (
                          <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                            {feature.duration}
                          </span>
                        )}
                      </div>
                      {feature.description && (
                        <p className="text-muted-foreground text-sm mt-1 leading-relaxed">
                          {feature.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Target Audience, Location, Learning Goals — between description and price */}
          {(service.targetAudience || service.location || (service.learningGoals && service.learningGoals.length > 0)) && (
            <div className="mb-12 space-y-6">
              {service.targetAudience && (
                <div className={`rounded-xl border p-5 ${
                  color === "primary"
                    ? "border-primary/10 bg-primary/[0.02]"
                    : "border-brand-gold/10 bg-brand-gold/[0.02]"
                }`}>
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-2">
                    <Target className={`h-5 w-5 ${color === "primary" ? "text-primary" : "text-brand-gold"}`} />
                    Doelgroep
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {service.targetAudience}
                  </p>
                </div>
              )}

              {service.location && (
                <div className={`rounded-xl border p-5 ${
                  color === "primary"
                    ? "border-primary/10 bg-primary/[0.02]"
                    : "border-brand-gold/10 bg-brand-gold/[0.02]"
                }`}>
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-2">
                    <MapPin className={`h-5 w-5 ${color === "primary" ? "text-primary" : "text-brand-gold"}`} />
                    Locatie
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {service.location}
                  </p>
                </div>
              )}

              {service.learningGoals && service.learningGoals.length > 0 && (
                <div className={`rounded-xl border p-5 ${
                  color === "primary"
                    ? "border-primary/10 bg-primary/[0.02]"
                    : "border-brand-gold/10 bg-brand-gold/[0.02]"
                }`}>
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
                    <GraduationCap className={`h-5 w-5 ${color === "primary" ? "text-primary" : "text-brand-gold"}`} />
                    Leerdoelen
                  </h3>
                  <ul className="space-y-2">
                    {service.learningGoals.map((goal, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <CheckCircle2
                          className={`h-5 w-5 shrink-0 mt-0.5 ${
                            color === "primary" ? "text-primary" : "text-brand-gold"
                          }`}
                        />
                        <span className="text-muted-foreground leading-relaxed">
                          {goal}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Price + Duration */}
          {(service.price !== undefined && service.price !== null) || service.duration ? (
            <div className="flex items-center gap-6 mb-12 flex-wrap">
              {service.price !== undefined && service.price !== null && (
                <span className="text-2xl font-extrabold text-foreground">
                  €{service.price}
                  {service.priceUnit ? ` ${service.priceUnit}` : ""}
                </span>
              )}
              {service.duration && (
                <span className="text-muted-foreground font-medium text-lg">
                  {service.duration}
                </span>
              )}
            </div>
          ) : null}

          {/* Contact CTA */}
          <div className="mb-16">
            <div
              className={`rounded-2xl p-8 md:p-10 text-center ${
                color === "primary"
                  ? "bg-primary/5 border border-primary/10"
                  : "bg-brand-gold/5 border border-brand-gold/10"
              }`}
            >
              <h3 className="text-xl font-bold text-foreground mb-2">
                Interesse in {service.title}?
              </h3>
              <p className="text-muted-foreground mb-6">
                Neem contact op voor meer informatie of om direct te boeken.
              </p>
              <button
                onClick={() => setContactDialogOpen(true)}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all shadow-md cursor-pointer ${
                  color === "primary"
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/20"
                    : "bg-brand-gold text-white hover:bg-brand-gold/90 shadow-brand-gold/20"
                }`}
              >
                <Mail className="h-4 w-4" />
                Contact opnemen
              </button>
            </div>
          </div>

          {/* Reviews Section */}
          <ReviewsSection serviceId={service._id} color={color} />
        </div>
      </section>

      <ContactDialog
        open={contactDialogOpen}
        onOpenChange={setContactDialogOpen}
        services={allServices}
        preselectedService={service.title}
      />
    </>
  );
}

function ReviewsSection({
  serviceId,
  color,
}: {
  serviceId: Id<"services">;
  color: string;
}) {
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const pathname = usePathname();
  const reviews = useQuery(api.reviews.listByService, { serviceId });
  const submitReview = useMutation(api.reviews.submit);

  const [showForm, setShowForm] = useState(false);
  const [schoolName, setSchoolName] = useState("");
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleWriteReview = () => {
    if (!isAuthenticated) {
      router.push(`/signin?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!name.trim() || !text.trim()) {
      toast.error("Naam en tekst zijn verplicht");
      return;
    }
    setIsSubmitting(true);
    try {
      await submitReview({
        serviceId,
        schoolName: schoolName.trim() || undefined,
        name: name.trim(),
        rating,
        text: text.trim(),
      });
      setSubmitted(true);
      setSchoolName("");
      setName("");
      setRating(5);
      setText("");
      setShowForm(false);
      toast.success(
        "Bedankt voor je review! Deze wordt beoordeeld en daarna geplaatst."
      );
    } catch {
      toast.error("Er ging iets mis bij het versturen van je review");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-extrabold text-foreground">
          Reviews
          {reviews && reviews.length > 0 && (
            <span className="text-muted-foreground font-normal text-base ml-2">
              ({reviews.length})
            </span>
          )}
        </h2>
        {!submitted && !showForm && (
          <Button
            onClick={handleWriteReview}
            variant="outline"
            className="gap-2"
          >
            {isAuthenticated ? (
              <Star className="h-4 w-4" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            Review schrijven
          </Button>
        )}
      </div>

      {showForm && isAuthenticated && (
        <div className="mb-10 rounded-2xl border border-border bg-card p-6 md:p-8 space-y-5">
          <h3 className="text-lg font-bold text-foreground">
            Schrijf een review
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Naam school</Label>
              <Input
                placeholder="Naam van de school"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Naam *</Label>
              <Input
                placeholder="Je naam"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Beoordeling</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-0.5 cursor-pointer"
                >
                  <Star
                    className={`h-7 w-7 transition-colors ${
                      star <= rating
                        ? "fill-brand-gold text-brand-gold"
                        : "text-muted-foreground/30"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Review *</Label>
            <Textarea
              placeholder="Deel je ervaring met deze workshop..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
            />
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
              <Send className="h-4 w-4" />
              {isSubmitting ? "Versturen..." : "Versturen"}
            </Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Annuleren
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Je review wordt eerst beoordeeld voordat deze zichtbaar wordt.
          </p>
        </div>
      )}

      {submitted && (
        <div className="mb-10 rounded-2xl border border-brand-gold/20 bg-brand-gold/5 p-6 text-center">
          <CheckCircle2 className="h-8 w-8 text-brand-gold mx-auto mb-3" />
          <p className="font-bold text-foreground">Bedankt voor je review!</p>
          <p className="text-sm text-muted-foreground mt-1">
            Je review wordt beoordeeld en daarna zichtbaar op deze pagina.
          </p>
        </div>
      )}

      {reviews && reviews.length > 0 ? (
        <div className="space-y-6">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-6 md:p-8"
            >
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: review.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-brand-gold text-brand-gold"
                  />
                ))}
                {Array.from({ length: 5 - review.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 text-muted-foreground/20"
                  />
                ))}
              </div>

              <p className="text-muted-foreground leading-relaxed mb-4">
                &ldquo;{review.text}&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    color === "primary"
                      ? "bg-primary/10"
                      : "bg-brand-gold/10"
                  }`}
                >
                  <span
                    className={`text-sm font-bold ${
                      color === "primary"
                        ? "text-primary"
                        : "text-brand-gold"
                    }`}
                  >
                    {review.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-foreground text-sm">
                    {review.name}
                  </span>
                  {review.schoolName && (
                    <span className="text-xs text-muted-foreground">
                      {review.schoolName}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        !submitted && (
          <div className="text-center py-12 text-muted-foreground">
            <Star className="h-10 w-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm">
              Nog geen reviews voor dit aanbod. Wees de eerste!
            </p>
          </div>
        )
      )}
    </div>
  );
}
