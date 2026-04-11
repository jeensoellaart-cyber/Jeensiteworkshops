import { ProfielPage } from "./_components/ProfielPage";
import { Navbar } from "../_components/Navbar";
import { Footer } from "../_components/Footer";

export default function ProfielRoute() {
  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="pt-[72px] flex-1">
        <ProfielPage />
      </div>
      <Footer />
    </main>
  );
}
