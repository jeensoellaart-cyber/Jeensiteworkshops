import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { ServiceDetailPage } from "./_components/ServiceDetailPage";
import { Navbar } from "../../_components/Navbar";
import { Footer } from "../../_components/Footer";

export default async function ServiceDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const preloadedService = await preloadQuery(api.services.getById, {
    id: id as Id<"services">,
  });

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="pt-[72px]">
        <ServiceDetailPage preloadedService={preloadedService} />
      </div>
      <Footer />
    </main>
  );
}
