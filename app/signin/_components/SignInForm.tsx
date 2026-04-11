"use client";

import { useState, useEffect } from "react";
import { useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { toast } from "sonner";
import { Lock, ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";

type AuthMode = "signIn" | "signUp" | "forgot" | "resetCode";

export function SignInForm() {
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const { signIn } = useAuthActions();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mode, setMode] = useState<AuthMode>("signIn");

  // Redirect after successful authentication
  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      router.push(redirectTo || "/");
    }
  }, [isAuthenticated, authLoading, redirectTo, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === "forgot") {
      if (!email.trim()) {
        toast.error("Vul je e-mailadres in");
        return;
      }
      setIsSubmitting(true);
      try {
        await signIn("password", { email, flow: "reset" });
        toast.success("Verificatiecode verzonden! Check je e-mail.");
        setMode("resetCode");
      } catch {
        toast.error("Kon geen reset-email sturen. Controleer je e-mailadres.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (mode === "resetCode") {
      if (!resetCode.trim() || !newPassword.trim()) {
        toast.error("Vul de code en je nieuwe wachtwoord in");
        return;
      }
      if (newPassword.length < 8) {
        toast.error("Wachtwoord moet minimaal 8 tekens zijn");
        return;
      }
      setIsSubmitting(true);
      try {
        await signIn("password", {
          email,
          code: resetCode,
          newPassword,
          flow: "reset-verification",
        });
        toast.success("Wachtwoord succesvol gewijzigd!");
        setMode("signIn");
        setPassword("");
        setNewPassword("");
        setResetCode("");
      } catch {
        toast.error("Ongeldige code of er ging iets mis. Probeer opnieuw.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // signIn or signUp
    if (!email.trim() || !password.trim()) {
      toast.error("Vul alle velden in");
      return;
    }

    setIsSubmitting(true);
    try {
      await signIn("password", { email, password, flow: mode });
      if (mode === "signUp") {
        toast.success("Account aangemaakt!");
      } else {
        toast.success("Succesvol ingelogd!");
      }
    } catch {
      toast.error(
        mode === "signIn"
          ? "Ongeldige inloggegevens"
          : "Aanmaken mislukt. Probeer een ander email."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    try {
      await signIn("google");
    } catch {
      toast.error("Google login mislukt. Probeer opnieuw.");
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Laden...</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Doorsturen...</span>
        </div>
      </div>
    );
  }

  const getTitle = () => {
    switch (mode) {
      case "signIn":
        return "Inloggen";
      case "signUp":
        return "Account aanmaken";
      case "forgot":
        return "Wachtwoord vergeten";
      case "resetCode":
        return "Code invoeren";
    }
  };

  const getDescription = () => {
    switch (mode) {
      case "signIn":
        return "Log in met je account";
      case "signUp":
        return "Maak een nieuw account aan";
      case "forgot":
        return "Voer je e-mail in om een resetcode te ontvangen";
      case "resetCode":
        return "Voer de code in die je per e-mail hebt ontvangen";
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-4">
        <Link
          href={redirectTo || "/"}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Terug
        </Link>

        <Card>
          <CardHeader className="text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              {mode === "forgot" || mode === "resetCode" ? (
                <Mail className="h-5 w-5 text-primary" />
              ) : (
                <Lock className="h-5 w-5 text-primary" />
              )}
            </div>
            <CardTitle className="text-xl">{getTitle()}</CardTitle>
            <CardDescription>{getDescription()}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email field - always shown except resetCode */}
              {mode !== "resetCode" && (
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="je@email.nl"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              )}

              {/* Password field - only for signIn/signUp */}
              {(mode === "signIn" || mode === "signUp") && (
                <div className="space-y-2">
                  <Label htmlFor="password">Wachtwoord</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              )}

              {/* Reset code fields */}
              {mode === "resetCode" && (
                <>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <p className="text-sm text-muted-foreground bg-muted px-3 py-2 rounded-md">
                      {email}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resetCode">Verificatiecode</Label>
                    <Input
                      id="resetCode"
                      type="text"
                      placeholder="123456"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      required
                      autoComplete="one-time-code"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Nieuw wachtwoord</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="Minimaal 8 tekens"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={8}
                    />
                  </div>
                </>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Even geduld..."
                  : mode === "signIn"
                    ? "Inloggen"
                    : mode === "signUp"
                      ? "Account aanmaken"
                      : mode === "forgot"
                        ? "Verstuur resetcode"
                        : "Wachtwoord wijzigen"}
              </Button>
            </form>

            {/* Forgot password link - only on signIn mode */}
            {mode === "signIn" && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  Wachtwoord vergeten?
                </button>
              </div>
            )}

            {/* Divider & Google sign-in - on signIn/signUp */}
            {(mode === "signIn" || mode === "signUp") && (
              <>
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      of
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleGoogleSignIn}
                  disabled={isSubmitting}
                >
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Inloggen met Google
                </Button>
              </>
            )}

            {/* Navigation between modes */}
            <div className="mt-4 text-center">
              {mode === "signIn" && (
                <button
                  type="button"
                  onClick={() =>
                    setMode("signUp")
                  }
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  Nog geen account? Maak er een aan
                </button>
              )}
              {mode === "signUp" && (
                <button
                  type="button"
                  onClick={() => setMode("signIn")}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  Al een account? Log in
                </button>
              )}
              {(mode === "forgot" || mode === "resetCode") && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("signIn");
                    setResetCode("");
                    setNewPassword("");
                  }}
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Terug naar inloggen
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
