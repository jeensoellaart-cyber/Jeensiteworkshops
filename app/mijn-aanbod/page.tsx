import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { AanbodPage } from "./_components/AanbodPage";
import { Navbar } from "../_components/Navbar";
import { Footer } from "../_components/Footer";

export default async function MijnAanbodRoute() {
  const preloadedServices = await preloadQuery(api.services.list);
  const preloadedCategories = await preloadQuery(api.serviceCategories.list);

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="pt-[72px]">
        <AanbodPage
          preloadedServices={preloadedServices}
          preloadedCategories={preloadedCategories}
        />
      </div>
      <Footer />
    </main>
  );
}
