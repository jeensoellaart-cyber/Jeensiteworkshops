"use client";

import { Film, PenTool } from "lucide-react";

export function Activities() {
  return (
    <section id="activiteiten" className="py-24 px-6 bg-card">
      <div className="max-w-5xl mx-auto">
        <p className="text-xs font-bold text-brand-gold uppercase tracking-[0.35em] mb-4 text-center">
          Wat ik doe
        </p>
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground text-center mb-4">
          Creatieve activiteiten
        </h2>
        <div className="flex items-center justify-center gap-2 mb-16">
          <div className="h-1 w-10 bg-primary rounded-full" />
          <div className="h-1 w-6 bg-brand-gold rounded-full" />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Filmmaking */}
          <div className="group relative rounded-2xl border border-border bg-background p-8 md:p-10 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/15 transition-colors">
              <Film className="h-7 w-7 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-3">
              Filmmaking
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Van script tot scherm — kinderen leren hun eigen verhalen vertellen
              door middel van film. Ze ontdekken de magie van camera, regie en
              montage in een veilige, creatieve omgeving.
            </p>
            <div className="mt-6 h-1 w-12 rounded-full bg-primary group-hover:w-20 transition-all duration-500" />
          </div>

          {/* Creative Writing */}
          <div className="group relative rounded-2xl border border-border bg-background p-8 md:p-10 hover:border-brand-gold/40 hover:shadow-xl hover:shadow-brand-gold/5 transition-all duration-300">
            <div className="w-14 h-14 rounded-xl bg-brand-gold/15 flex items-center justify-center mb-6 group-hover:bg-brand-gold/25 transition-colors">
              <PenTool className="h-7 w-7 text-brand-gold" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-3">
              Creatief schrijven
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Woorden krijgen vleugels — kinderen ontdekken hun eigen stem door
              verhalen, gedichten en scripts te schrijven. Elke pen vertelt een
              uniek verhaal dat gehoord mag worden.
            </p>
            <div className="mt-6 h-1 w-12 rounded-full bg-brand-gold group-hover:w-20 transition-all duration-500" />
          </div>
        </div>
      </div>
    </section>
  );
}
