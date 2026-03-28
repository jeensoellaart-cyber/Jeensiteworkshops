"use client";

export function Keywords() {
  return (
    <section className="py-20 px-6 bg-card">
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-xs font-bold text-brand-gold uppercase tracking-[0.35em] mb-8">
          Waar ik voor sta
        </p>

        <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground leading-snug">
          Ervaren in het begeleiden van
          <br className="hidden md:block" />
          {" "}naschoolse activiteiten
        </h2>

        {/* Red & gold accent bar */}
        <div className="flex items-center justify-center gap-2 mt-10">
          <div className="h-1 w-10 bg-primary rounded-full" />
          <div className="h-1 w-6 bg-brand-gold rounded-full" />
        </div>
      </div>
    </section>
  );
}
