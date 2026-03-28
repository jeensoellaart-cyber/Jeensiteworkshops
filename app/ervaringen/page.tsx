import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { ErvaringenPage } from "./_components/ErvaringenPage";
import { Navbar } from "../_components/Navbar";
import { Footer } from "../_components/Footer";

export default async function ErvaringenRoute() {
  const preloadedErvaringen = await preloadQuery(api.ervaringen.list);

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="pt-[72px]">
        <ErvaringenPage preloadedErvaringen={preloadedErvaringen} />
      </div>
      <Footer />
    </main>
  );
}
