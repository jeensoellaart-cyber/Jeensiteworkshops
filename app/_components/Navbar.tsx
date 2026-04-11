"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { User, LogOut, LayoutDashboard, UserCircle, Send } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { isAuthenticated } = useConvexAuth();
  const user = useQuery(api.userRoles.currentUser);
  const settings = useQuery(api.siteSettings.get);
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const siteName = settings?.siteName || "Jane Sulaert";
  const logoUrl = settings?.logoUrl || null;

  return (
    <nav className="fixed top-0 z-50 w-full bg-background/95 backdrop-blur-md border-b border-border">
      <div className="max-w-6xl mx-auto px-6 h-[72px] flex items-center justify-between">
        {/* Left: Brand with logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          {logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="Logo"
              className="w-9 h-9 rounded-lg object-contain transition-transform group-hover:scale-105"
            />
          )}
          <span className="text-lg font-extrabold tracking-tight text-foreground">
            {siteName}
          </span>
        </Link>

        {/* Right: Mijn aanbod + Theme toggle + Avatar */}
        <div className="flex items-center gap-3">
          <Link
            href="/mijn-aanbod"
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-full text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            Mijn aanbod
          </Link>
          <Link
            href="/ervaringen"
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-full text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            Ervaringen
          </Link>
          {/* Contact icon — mobile only, same style as theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full md:hidden"
            onClick={() => {
              const el = document.getElementById("contact");
              if (el) {
                el.scrollIntoView({ behavior: "smooth" });
              }
            }}
            aria-label="Contact"
          >
            <Send className="h-4 w-4 text-muted-foreground" />
          </Button>
          <ThemeToggle />

          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="w-9 h-9 rounded-full bg-muted flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-primary/30 transition-all duration-200 cursor-pointer"
            >
              {isAuthenticated && user ? (
                user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-primary">
                    {(user.name || user.email || "U").charAt(0).toUpperCase()}
                  </span>
                )
              ) : (
                <User className="h-4 w-4 text-muted-foreground" />
              )}
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-border bg-popover shadow-xl p-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                  {isAuthenticated && user ? (
                    <>
                      <div className="px-3 py-2.5 border-b border-border mb-1">
                        <p className="text-sm font-semibold truncate">
                          {user.name || user.email}
                        </p>
                        {user.email && user.name && (
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {user.email}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          router.push("/dashboard?section=account");
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors cursor-pointer"
                      >
                        <UserCircle className="h-4 w-4" />
                        Mijn profiel
                      </button>
                      {user.isAdmin && (
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            router.push("/dashboard");
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors cursor-pointer"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          void signOut();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors text-destructive cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Uitloggen
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        router.push("/dashboard");
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors cursor-pointer"
                    >
                      <User className="h-4 w-4" />
                      Inloggen
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
