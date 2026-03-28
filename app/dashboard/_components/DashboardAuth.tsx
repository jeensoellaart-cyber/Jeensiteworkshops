"use client";

import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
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
import { Lock } from "lucide-react";

export function DashboardAuth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const { signIn } = useAuthActions();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Vul alle velden in");
      return;
    }

    setIsLoading(true);
    try {
      await signIn("password", { email, password, flow: mode });
      if (mode === "signUp") {
        toast.success("Account aangemaakt! Vraag de beheerder om admin-rechten.");
      }
    } catch {
      toast.error(
        mode === "signIn"
          ? "Ongeldige inloggegevens"
          : "Aanmaken mislukt. Probeer een ander email."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <Lock className="h-5 w-5 text-primary" />
          </div>
          <CardTitle className="text-xl">
            {mode === "signIn" ? "Dashboard Login" : "Account aanmaken"}
          </CardTitle>
          <CardDescription>
            {mode === "signIn"
              ? "Log in om de website te beheren"
              : "Maak een account aan (admin-rechten vereist)"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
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
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  {mode === "signIn" ? "Inloggen..." : "Aanmaken..."}
                </span>
              ) : mode === "signIn" ? (
                "Inloggen"
              ) : (
                "Account aanmaken"
              )}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
              className="text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer"
            >
              {mode === "signIn"
                ? "Nog geen account? Registreer hier"
                : "Al een account? Log in"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
