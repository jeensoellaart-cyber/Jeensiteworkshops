"use client";

import { useState, useEffect } from "react";
import { Preloaded, useQuery, usePreloadedQuery, useMutation } from "convex/react";
import { useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { VideoManager } from "./VideoManager";
import { SocialLinksManager } from "./SocialLinksManager";
import { MessagesViewer } from "./MessagesViewer";
import { GalleryManager } from "./GalleryManager";
import { ServicesManager } from "./ServicesManager";
import { CategoriesManager } from "./CategoriesManager";
import { StoryManager } from "./StoryManager";
import { PillarsManager } from "./PillarsManager";
import { HeroHeadlineManager } from "./HeroHeadlineManager";
import { UsersManager } from "./UsersManager";
import { SiteSettingsManager } from "./SiteSettingsManager";
import { ErvaringenManager } from "./ErvaringenManager";
import { AccountManager } from "./AccountManager";
import { ReviewsManager } from "./ReviewsManager";
import { DashboardAuth } from "./DashboardAuth";
import { CharityManager } from "./CharityManager";
import {
  Film,
  Share2,
  MessageSquare,
  LogOut,
  ExternalLink,
  ShieldAlert,
  ImagePlus,
  Users,
  Briefcase,
  BookOpen,
  Gem,
  Settings,
  FolderOpen,
  Quote,
  Menu,
  X,
  User,
  Mail,
  Save,
  MessageSquareText,
  Building2,
  Phone,
  FileText,
  Type,
  Heart,
  Heading,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type SidebarItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  group: string;
};

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: "services", label: "Aanbod", icon: <Briefcase className="h-4 w-4" />, group: "Content" },
  { id: "categories", label: "Categorieën", icon: <FolderOpen className="h-4 w-4" />, group: "Content" },
  { id: "hero-headline", label: "Hoofdtrefwoorden", icon: <Heading className="h-4 w-4" />, group: "Content" },
  { id: "hero-text", label: "Hero Tekst", icon: <Type className="h-4 w-4" />, group: "Content" },
  { id: "video", label: "Video", icon: <Film className="h-4 w-4" />, group: "Content" },
  { id: "gallery", label: "Foto's", icon: <ImagePlus className="h-4 w-4" />, group: "Content" },
  { id: "story", label: "Verhaal", icon: <BookOpen className="h-4 w-4" />, group: "Content" },
  { id: "pillars", label: "Pilaren", icon: <Gem className="h-4 w-4" />, group: "Content" },
  { id: "ervaringen", label: "Ervaringen", icon: <Quote className="h-4 w-4" />, group: "Content" },
  { id: "charities", label: "Goede Doelen", icon: <Heart className="h-4 w-4" />, group: "Content" },
  { id: "reviews", label: "Reviews", icon: <MessageSquareText className="h-4 w-4" />, group: "Content" },
  { id: "social", label: "Social Media", icon: <Share2 className="h-4 w-4" />, group: "Communicatie" },
  { id: "messages", label: "Berichten", icon: <MessageSquare className="h-4 w-4" />, group: "Communicatie" },
  { id: "contact-email", label: "Contact E-mail", icon: <Mail className="h-4 w-4" />, group: "Communicatie" },
  { id: "contact-info", label: "Contactgegevens", icon: <Phone className="h-4 w-4" />, group: "Communicatie" },
  { id: "business-info", label: "Bedrijfsgegevens", icon: <Building2 className="h-4 w-4" />, group: "Communicatie" },
  { id: "legal", label: "Voorwaarden & Privacy", icon: <FileText className="h-4 w-4" />, group: "Beheer" },
  { id: "users", label: "Gebruikers", icon: <Users className="h-4 w-4" />, group: "Beheer" },
  { id: "settings", label: "Instellingen", icon: <Settings className="h-4 w-4" />, group: "Beheer" },
  { id: "account", label: "Mijn Account", icon: <User className="h-4 w-4" />, group: "Beheer" },
];

export function DashboardShell({
  preloadedSettings,
  preloadedSocialLinks,
  preloadedMessages,
  preloadedGalleryImages,
  preloadedServices,
  preloadedMyStory,
  preloadedPillars,
  preloadedCategories,
  preloadedStorySections,
  preloadedErvaringen,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
  preloadedSocialLinks: Preloaded<typeof api.socialLinks.list>;
  preloadedMessages: Preloaded<typeof api.contactMessages.list>;
  preloadedGalleryImages: Preloaded<typeof api.galleryImages.list>;
  preloadedServices: Preloaded<typeof api.services.list>;
  preloadedMyStory: Preloaded<typeof api.myStory.get>;
  preloadedPillars: Preloaded<typeof api.pillars.list>;
  preloadedCategories: Preloaded<typeof api.serviceCategories.list>;
  preloadedStorySections: Preloaded<typeof api.storySections.list>;
  preloadedErvaringen: Preloaded<typeof api.ervaringen.list>;
}) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signOut } = useAuthActions();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAdmin = useQuery(api.userRoles.isAdmin);
  const user = useQuery(api.userRoles.currentUser);

  const sectionParam = searchParams.get("section");
  const [activeSection, setActiveSection] = useState(sectionParam || "services");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync with URL params
  useEffect(() => {
    if (sectionParam && SIDEBAR_ITEMS.some((item) => item.id === sectionParam)) {
      setActiveSection(sectionParam);
    }
  }, [sectionParam]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Laden...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <DashboardAuth />;
  }

  if (isAdmin === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Rechten controleren...</span>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="max-w-md text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <ShieldAlert className="h-8 w-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Geen toegang</h1>
          <p className="text-muted-foreground">
            Je account heeft geen admin-rechten om het dashboard te gebruiken.
            Neem contact op met de beheerder.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button variant="outline" onClick={() => router.push("/")}>
              Naar website
            </Button>
            <Button variant="destructive" onClick={() => void signOut()}>
              Uitloggen
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Group sidebar items
  const groups = SIDEBAR_ITEMS.reduce(
    (acc, item) => {
      if (!acc[item.group]) acc[item.group] = [];
      acc[item.group].push(item);
      return acc;
    },
    {} as Record<string, SidebarItem[]>
  );

  const renderContent = () => {
    switch (activeSection) {
      case "services":
        return <ServicesManager preloadedServices={preloadedServices} />;
      case "categories":
        return <CategoriesManager preloadedCategories={preloadedCategories} />;
      case "hero-headline":
        return <HeroHeadlineManager preloadedSettings={preloadedSettings} />;
      case "hero-text":
        return <HeroTextManager preloadedSettings={preloadedSettings} />;
      case "video":
        return <VideoManager preloadedSettings={preloadedSettings} />;
      case "gallery":
        return <GalleryManager preloadedGalleryImages={preloadedGalleryImages} />;
      case "story":
        return (
          <StoryManager
            preloadedMyStory={preloadedMyStory}
            preloadedStorySections={preloadedStorySections}
          />
        );
      case "pillars":
        return <PillarsManager preloadedPillars={preloadedPillars} />;
      case "ervaringen":
        return <ErvaringenManager preloadedErvaringen={preloadedErvaringen} />;
      case "charities":
        return <CharityManager />;
      case "reviews":
        return <ReviewsManager />;
      case "social":
        return <SocialLinksManager preloadedSocialLinks={preloadedSocialLinks} />;
      case "messages":
        return <MessagesViewer preloadedMessages={preloadedMessages} />;
      case "contact-email":
        return <ContactEmailManager preloadedSettings={preloadedSettings} />;
      case "contact-info":
        return <ContactInfoManager preloadedSettings={preloadedSettings} />;
      case "business-info":
        return <BusinessInfoManager preloadedSettings={preloadedSettings} />;
      case "legal":
        return <LegalManager preloadedSettings={preloadedSettings} />;
      case "users":
        return <UsersManager />;
      case "settings":
        return <SiteSettingsManager preloadedSettings={preloadedSettings} />;
      case "account":
        return <AccountManager />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            >
              {sidebarOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground text-sm font-bold">
                  D
                </span>
              </div>
              <h1 className="text-lg font-bold text-foreground hidden sm:block">
                Dashboard
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/")}
              className="gap-2 text-muted-foreground"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">Website</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void signOut()}
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Uitloggen</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={cn(
            "fixed top-16 bottom-0 left-0 z-20 w-64 bg-background border-r border-border overflow-y-auto transition-transform duration-200 ease-in-out lg:sticky lg:translate-x-0 lg:z-0 lg:h-[calc(100vh-4rem)]",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="p-4 space-y-6">
            {/* User info at top of sidebar */}
            {user && (
              <button
                onClick={() => {
                  setActiveSection("account");
                  setSidebarOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left cursor-pointer",
                  activeSection === "account"
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted"
                )}
              >
                <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0 border border-border">
                  {user.image ? (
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
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {user.name || "Geen naam"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
              </button>
            )}

            {/* Grouped navigation */}
            {Object.entries(groups).map(([group, items]) => (
              <div key={group}>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                  {group}
                </p>
                <div className="space-y-0.5">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveSection(item.id);
                        setSidebarOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-left cursor-pointer",
                        activeSection === item.id
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
}

// ─── Hero Text Manager ───────────────────────────────────────────────────────

function HeroTextManager({
  preloadedSettings,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
}) {
  const settings = usePreloadedQuery(preloadedSettings);
  const upsertSettings = useMutation(api.siteSettings.upsert);
  const [heroSubtitle, setHeroSubtitle] = useState(
    settings?.heroSubtitle || "Ervaren in het begeleiden van naschoolse activiteiten"
  );
  const [heroText, setHeroText] = useState(
    settings?.heroText ||
      "Ik activeer de kinderen om een stukje van hunzelf mee te nemen in het creatief proces. Dit is mijn passie."
  );
  const [heroHighlight, setHeroHighlight] = useState(
    settings?.heroHighlight || "Elk verhaal mag gehoord worden."
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setHeroSubtitle(
        settings.heroSubtitle ||
          "Ervaren in het begeleiden van naschoolse activiteiten"
      );
      setHeroText(
        settings.heroText ||
          "Ik activeer de kinderen om een stukje van hunzelf mee te nemen in het creatief proces. Dit is mijn passie."
      );
      setHeroHighlight(
        settings.heroHighlight || "Elk verhaal mag gehoord worden."
      );
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await upsertSettings({
        heroSubtitle: heroSubtitle.trim() || undefined,
        heroText: heroText.trim() || undefined,
        heroHighlight: heroHighlight.trim() || undefined,
      });
      toast.success("Hero teksten opgeslagen!");
    } catch {
      toast.error("Fout bij opslaan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Type className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Hero Teksten</CardTitle>
            <CardDescription>
              De teksten onder de drie hoofdtrefwoorden op de homepage.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">

        <div className="space-y-2">
          <Label>Ondertitel</Label>
          <p className="text-xs text-muted-foreground">
            De vetgedrukte koptekst onder de drie trefwoorden.
          </p>
          <Input
            placeholder="bijv. Ervaren in het begeleiden van naschoolse activiteiten"
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Tekst</Label>
          <p className="text-xs text-muted-foreground">
            De hoofdtekst die onder de ondertitel wordt getoond.
          </p>
          <Textarea
            placeholder="bijv. Ik activeer de kinderen om een stukje van hunzelf mee te nemen..."
            value={heroText}
            onChange={(e) => setHeroText(e.target.value)}
            rows={3}
          />
        </div>
        <div className="space-y-2">
          <Label>Gemarkeerde tekst</Label>
          <p className="text-xs text-muted-foreground">
            De gekleurde tekst aan het einde van de paragraaf (wordt in de primaire kleur weergegeven).
          </p>
          <Input
            placeholder="bijv. Elk verhaal mag gehoord worden."
            value={heroHighlight}
            onChange={(e) => setHeroHighlight(e.target.value)}
          />
        </div>

        {/* Preview */}
        <div className="rounded-xl border border-border bg-muted/30 p-5 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Voorbeeld
          </p>
          <h3 className="text-lg font-extrabold text-foreground leading-snug">
            {heroSubtitle}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {heroText}{" "}
            {heroHighlight && (
              <span className="text-primary font-bold">{heroHighlight}</span>
            )}
          </p>
        </div>

        <Button onClick={handleSave} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Opslaan..." : "Opslaan"}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Contact Email Manager ───────────────────────────────────────────────────

function ContactEmailManager({
  preloadedSettings,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
}) {
  const settings = usePreloadedQuery(preloadedSettings);
  const upsertSettings = useMutation(api.siteSettings.upsert);
  const [ownerEmail, setOwnerEmail] = useState(settings?.ownerEmail || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings?.ownerEmail !== undefined) {
      setOwnerEmail(settings.ownerEmail || "");
    }
  }, [settings?.ownerEmail]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await upsertSettings({ ownerEmail: ownerEmail.trim() || undefined });
      toast.success("E-mailadres opgeslagen!");
    } catch {
      toast.error("Fout bij opslaan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Mail className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Contact E-mail</CardTitle>
            <CardDescription>
              Stel het e-mailadres in waarnaar contactberichten worden gestuurd.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="ownerEmail">E-mailadres eigenaar</Label>
          <p className="text-xs text-muted-foreground">
            Wanneer iemand het contactformulier invult, wordt een notificatie naar dit adres gestuurd.
            De afzender ontvangt ook een bevestigingsmail.
          </p>
          <div className="flex gap-3">
            <Input
              id="ownerEmail"
              type="email"
              placeholder="bijv. jane@voorbeeld.nl"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              className="max-w-sm"
            />
            <Button
              onClick={handleSave}
              disabled={saving}
              className="gap-2 shrink-0"
            >
              <Save className="h-4 w-4" />
              {saving ? "Opslaan..." : "Opslaan"}
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-muted/30 p-5 space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Hoe werkt het?</h4>
          <ul className="text-sm text-muted-foreground space-y-2">
            <li className="flex gap-2">
              <span className="text-primary font-bold shrink-0">1.</span>
              Een bezoeker vult het contactformulier in met naam, e-mail en bericht.
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold shrink-0">2.</span>
              <span><strong>Jij</strong> ontvangt een notificatie-e-mail op het bovenstaande adres met alle gegevens.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold shrink-0">3.</span>
              <span><strong>De bezoeker</strong> ontvangt automatisch een bevestiging dat het bericht is ontvangen.</span>
            </li>
          </ul>
          <div className="mt-3 p-3 bg-brand-gold/5 border border-brand-gold/20 rounded-lg">
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">Opmerking:</strong> E-mails worden verzonden via Resend.
              Zorg dat de <code className="px-1 py-0.5 bg-muted rounded text-xs">RESEND_API_KEY</code>{" "}
              omgevingsvariabele is ingesteld op je Convex-dashboard voor de e-mailfunctionaliteit.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Contact Info Manager (phone, email, WhatsApp) ──────────────────────────

function ContactInfoManager({
  preloadedSettings,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
}) {
  const settings = usePreloadedQuery(preloadedSettings);
  const upsertSettings = useMutation(api.siteSettings.upsert);
  const [phone, setPhone] = useState(settings?.phone || "");
  const [whatsapp, setWhatsapp] = useState(settings?.whatsappNumber || "");
  const [displayEmail, setDisplayEmail] = useState(settings?.contactEmailDisplay || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setPhone(settings.phone || "");
      setWhatsapp(settings.whatsappNumber || "");
      setDisplayEmail(settings.contactEmailDisplay || "");
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await upsertSettings({
        phone: phone.trim() || undefined,
        whatsappNumber: whatsapp.trim() || undefined,
        contactEmailDisplay: displayEmail.trim() || undefined,
      });
      toast.success("Contactgegevens opgeslagen!");
    } catch {
      toast.error("Fout bij opslaan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Phone className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Contactgegevens</CardTitle>
            <CardDescription>
              Telefoonnummer, WhatsApp en e-mail die op de website worden getoond.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label>Telefoonnummer</Label>
          <Input
            placeholder="bijv. 06 12345678"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="space-y-2">
          <Label>WhatsApp nummer (met landcode)</Label>
          <p className="text-xs text-muted-foreground">
            Inclusief landcode zonder + of spaties, bijv. <code className="bg-muted px-1 py-0.5 rounded text-xs">31612345678</code>
          </p>
          <Input
            placeholder="bijv. 31612345678"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="space-y-2">
          <Label>E-mail (wordt getoond op website)</Label>
          <Input
            type="email"
            placeholder="bijv. info@janesulaert.nl"
            value={displayEmail}
            onChange={(e) => setDisplayEmail(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Opslaan..." : "Opslaan"}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Business Info Manager (KvK, address) ───────────────────────────────────

function BusinessInfoManager({
  preloadedSettings,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
}) {
  const settings = usePreloadedQuery(preloadedSettings);
  const upsertSettings = useMutation(api.siteSettings.upsert);
  const [kvk, setKvk] = useState(settings?.kvkNumber || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setKvk(settings.kvkNumber || "");
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await upsertSettings({
        kvkNumber: kvk.trim() || undefined,
      });
      toast.success("Bedrijfsgegevens opgeslagen!");
    } catch {
      toast.error("Fout bij opslaan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand-gold/10 flex items-center justify-center">
            <Building2 className="h-5 w-5 text-brand-gold" />
          </div>
          <div>
            <CardTitle>Bedrijfsgegevens</CardTitle>
            <CardDescription>
              KvK-nummer en andere bedrijfsinformatie die in de footer wordt getoond.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label>KvK-nummer</Label>
          <Input
            placeholder="bijv. 12345678"
            value={kvk}
            onChange={(e) => setKvk(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Opslaan..." : "Opslaan"}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Legal (Terms & Privacy) Manager ────────────────────────────────────────

function LegalManager({
  preloadedSettings,
}: {
  preloadedSettings: Preloaded<typeof api.siteSettings.get>;
}) {
  const settings = usePreloadedQuery(preloadedSettings);
  const upsertSettings = useMutation(api.siteSettings.upsert);
  const [terms, setTerms] = useState(settings?.termsContent || "");
  const [privacy, setPrivacy] = useState(settings?.privacyContent || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setTerms(settings.termsContent || "");
      setPrivacy(settings.privacyContent || "");
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await upsertSettings({
        termsContent: terms || undefined,
        privacyContent: privacy || undefined,
      });
      toast.success("Juridische teksten opgeslagen!");
    } catch {
      toast.error("Fout bij opslaan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
            <FileText className="h-5 w-5 text-foreground" />
          </div>
          <div>
            <CardTitle>Voorwaarden & Privacybeleid</CardTitle>
            <CardDescription>
              Beheer je algemene voorwaarden en privacybeleid. Deze zijn te vinden via de footer.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Algemene voorwaarden</Label>
          <Textarea
            placeholder="Schrijf hier je algemene voorwaarden..."
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            rows={12}
            className="font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <Label>Privacybeleid</Label>
          <Textarea
            placeholder="Schrijf hier je privacybeleid..."
            value={privacy}
            onChange={(e) => setPrivacy(e.target.value)}
            rows={12}
            className="font-mono text-sm"
          />
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Opslaan..." : "Opslaan"}
        </Button>
      </CardContent>
    </Card>
  );
}
