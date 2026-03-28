import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { DashboardShell } from "./_components/DashboardShell";

export default async function DashboardPage() {
  const preloadedSettings = await preloadQuery(api.siteSettings.get);
  const preloadedSocialLinks = await preloadQuery(api.socialLinks.list);
  const preloadedMessages = await preloadQuery(api.contactMessages.list);
  const preloadedGalleryImages = await preloadQuery(api.galleryImages.list);
  const preloadedServices = await preloadQuery(api.services.list);
  const preloadedMyStory = await preloadQuery(api.myStory.get);
  const preloadedPillars = await preloadQuery(api.pillars.list);
  const preloadedCategories = await preloadQuery(api.serviceCategories.list);
  const preloadedStorySections = await preloadQuery(api.storySections.list);
  const preloadedErvaringen = await preloadQuery(api.ervaringen.list);

  return (
    <DashboardShell
      preloadedSettings={preloadedSettings}
      preloadedSocialLinks={preloadedSocialLinks}
      preloadedMessages={preloadedMessages}
      preloadedGalleryImages={preloadedGalleryImages}
      preloadedServices={preloadedServices}
      preloadedMyStory={preloadedMyStory}
      preloadedPillars={preloadedPillars}
      preloadedCategories={preloadedCategories}
      preloadedStorySections={preloadedStorySections}
      preloadedErvaringen={preloadedErvaringen}
    />
  );
}
