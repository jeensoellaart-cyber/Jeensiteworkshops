import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { Navbar } from "@/app/_components/Navbar";
import { Footer } from "@/app/_components/Footer";
import { LegalPageContent } from "../voorwaarden/_components/LegalPageContent";

export default async function PrivacyPage() {
  const preloadedSettings = await preloadQuery(api.siteSettings.get);

  return (
    <main className="min-h-screen overflow-x-hidden">
      <Navbar />
      <div className="pt-[72px]">
        <LegalPageContent
          preloadedSettings={preloadedSettings}
          type="privacy"
        />
        <Footer />
      </div>
    </main>
  );
}
