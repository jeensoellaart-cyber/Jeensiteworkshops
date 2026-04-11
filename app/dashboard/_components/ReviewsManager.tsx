"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import {
  Star,
  Trash2,
  CheckCircle2,
  Clock,
  MessageSquareText,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export function ReviewsManager() {
  const reviews = useQuery(api.reviews.listAll);
  const pendingCount = useQuery(api.reviews.pendingCount);
  const approveReview = useMutation(api.reviews.approve);
  const removeReview = useMutation(api.reviews.remove);

  const handleApprove = async (id: Id<"reviews">) => {
    try {
      await approveReview({ id });
      toast.success("Review goedgekeurd en zichtbaar gemaakt!");
    } catch {
      toast.error("Fout bij goedkeuren");
    }
  };

  const handleDelete = async (id: Id<"reviews">) => {
    if (!confirm("Weet je zeker dat je deze review wilt verwijderen?")) return;
    try {
      await removeReview({ id });
      toast.success("Review verwijderd");
    } catch {
      toast.error("Fout bij verwijderen");
    }
  };

  // Separate pending and approved
  const pending = reviews?.filter((r) => !r.approved) || [];
  const approved = reviews?.filter((r) => r.approved) || [];

  return (
    <div className="space-y-6">
      {/* Pending reviews */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                Te beoordelen
                {pendingCount !== undefined && pendingCount > 0 && (
                  <span className="text-xs font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full">
                    {pendingCount}
                  </span>
                )}
              </CardTitle>
              <CardDescription>
                Reviews die wachten op goedkeuring voordat ze zichtbaar worden.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {pending.length > 0 ? (
            <div className="space-y-4">
              {pending.map((review) => (
                <div
                  key={review._id}
                  className="rounded-xl border border-amber-500/20 bg-amber-500/[0.03] p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary">
                          {review.serviceTitle}
                        </span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="h-3.5 w-3.5 fill-brand-gold text-brand-gold"
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed mb-2">
                        &ldquo;{review.text}&rdquo;
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold">{review.name}</span>
                        {review.schoolName && (
                          <>
                            <span>·</span>
                            <span>{review.schoolName}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(review._id)}
                        className="gap-1.5 bg-green-600 hover:bg-green-700 text-white"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Goedkeuren
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(review._id)}
                        className="gap-1.5 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle2 className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Geen reviews om te beoordelen</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approved reviews */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <MessageSquareText className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <CardTitle>
                Goedgekeurde reviews
                {approved.length > 0 && (
                  <span className="text-muted-foreground font-normal text-sm ml-2">
                    ({approved.length})
                  </span>
                )}
              </CardTitle>
              <CardDescription>
                Reviews die zichtbaar zijn op de website.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {approved.length > 0 ? (
            <div className="space-y-3">
              {approved.map((review) => (
                <div
                  key={review._id}
                  className="flex items-start gap-3 p-4 rounded-xl border border-border bg-background hover:border-green-500/20 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary">
                        {review.serviceTitle}
                      </span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3 w-3 fill-brand-gold text-brand-gold"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      &ldquo;{review.text}&rdquo;
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 font-semibold">
                      — {review.name}
                      {review.schoolName && (
                        <span className="font-normal"> · {review.schoolName}</span>
                      )}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive shrink-0"
                    onClick={() => handleDelete(review._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquareText className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Nog geen goedgekeurde reviews</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
