import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { Navbar } from "./_components/Navbar";
import { HeroVideo } from "./_components/HeroVideo";
import { PhotoGallery } from "./_components/PhotoGallery";
import { MijnVerhaal } from "./_components/MijnVerhaal";
import { MijnPilaren } from "./_components/MijnPilaren";
import { MijnAanbod } from "./_components/MijnAanbod";
import { Ervaringen } from "./_components/Ervaringen";
import { GoedeDoelenSection } from "./_components/GoedeDoelenSection";
import { ContactForm } from "./_components/ContactForm";
import { SocialLinks } from "./_components/SocialLinks";
import { Footer } from "./_components/Footer";

export default async function HomePage() {
  const preloadedSettings = await preloadQuery(api.siteSettings.get);
  const preloadedSocialLinks = await preloadQuery(api.socialLinks.list);
  const preloadedGalleryImages = await preloadQuery(api.galleryImages.list);
  const preloadedServices = await preloadQuery(api.services.list);
  const preloadedCategories = await preloadQuery(api.serviceCategories.list);
  const preloadedMyStory = await preloadQuery(api.myStory.get);
  const preloadedStorySections = await preloadQuery(api.storySections.list);
  const preloadedPillars = await preloadQuery(api.pillars.list);
  const preloadedErvaringen = await preloadQuery(api.ervaringen.list);
  const preloadedCharities = await preloadQuery(api.charities.list);

  return (
    <main className="min-h-screen overflow-x-hidden">
      <Navbar />
      {/* Spacer for fixed navbar */}
      <div className="pt-[72px]">
        <HeroVideo preloadedSettings={preloadedSettings} />
        <PhotoGallery preloadedGalleryImages={preloadedGalleryImages} />
        <MijnVerhaal preloadedMyStory={preloadedMyStory} preloadedStorySections={preloadedStorySections} />
        <MijnPilaren preloadedPillars={preloadedPillars} />
        <MijnAanbod preloadedServices={preloadedServices} preloadedCategories={preloadedCategories} />
        <Ervaringen preloadedErvaringen={preloadedErvaringen} />
        <GoedeDoelenSection preloadedCharities={preloadedCharities} />
        <ContactForm />
        <SocialLinks preloadedSocialLinks={preloadedSocialLinks} />
        <Footer />
      </div>
    </main>
  );
}
