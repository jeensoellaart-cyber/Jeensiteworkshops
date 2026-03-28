"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Cookie } from "lucide-react";
import Link from "next/link";

const COOKIE_KEY = "cookie-consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Check if user has already accepted/declined cookies
    const consent = localStorage.getItem(COOKIE_KEY);
    if (!consent) {
      // Small delay so it doesn't flash immediately on page load
      const timer = setTimeout(() => setVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(COOKIE_KEY, "accepted");
    setVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem(COOKIE_KEY, "declined");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="max-w-2xl mx-auto bg-card border border-border rounded-2xl shadow-2xl p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-brand-gold/10 flex items-center justify-center shrink-0">
            <Cookie className="h-5 w-5 text-brand-gold" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-foreground mb-1">
              Cookies
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed mb-4">
              Wij gebruiken cookies om je ervaring op onze website te verbeteren.
              Door verder te gaan, ga je akkoord met ons{" "}
              <Link
                href="/privacy"
                className="text-primary underline underline-offset-2 hover:text-primary/80"
              >
                privacybeleid
              </Link>
              .
            </p>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleAccept}
                size="sm"
                className="rounded-full text-xs font-bold px-5"
              >
                Accepteren
              </Button>
              <Button
                onClick={handleDecline}
                variant="ghost"
                size="sm"
                className="rounded-full text-xs font-bold px-5 text-muted-foreground"
              >
                Weigeren
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
