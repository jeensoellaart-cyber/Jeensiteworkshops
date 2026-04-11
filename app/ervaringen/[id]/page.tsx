import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { ErvaringDetailPage } from "./_components/ErvaringDetailPage";
import { Navbar } from "../../_components/Navbar";
import { Footer } from "../../_components/Footer";

export default async function ErvaringDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const preloadedErvaring = await preloadQuery(api.ervaringen.getById, {
    id: id as Id<"ervaringen">,
  });

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="pt-[72px]">
        <ErvaringDetailPage preloadedErvaring={preloadedErvaring} />
      </div>
      <Footer />
    </main>
  );
}
