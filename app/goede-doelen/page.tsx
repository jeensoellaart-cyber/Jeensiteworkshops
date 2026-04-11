import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { GoedeDoelenPage } from "./_components/GoedeDoelenPage";
import { Navbar } from "../_components/Navbar";
import { Footer } from "../_components/Footer";

export default async function GoedeDoelenRoute() {
  const preloadedCharities = await preloadQuery(api.charities.list);

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="pt-[72px]">
        <GoedeDoelenPage preloadedCharities={preloadedCharities} />
      </div>
      <Footer />
    </main>
  );
}
