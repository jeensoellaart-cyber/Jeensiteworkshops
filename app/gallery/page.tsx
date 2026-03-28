import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { GalleryPage } from "./_components/GalleryPage";
import { Navbar } from "../_components/Navbar";
import { Footer } from "../_components/Footer";

export default async function Gallery() {
  const preloadedGalleryImages = await preloadQuery(api.galleryImages.list);

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="pt-[72px] flex-1">
        <GalleryPage preloadedGalleryImages={preloadedGalleryImages} />
      </div>
      <Footer />
    </main>
  );
}
