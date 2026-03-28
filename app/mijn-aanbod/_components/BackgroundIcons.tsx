"use client";

/* ========================================================================
   Bold decorative background icons for the /mijn-aanbod page.
   Film    → red & dark — cameras, reels, clapperboards, film strips, DVDs
   Schrijven → gold & dark — feathers, paper, books, pencils, ink
   ======================================================================== */

export function FilmBackgroundIcons() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* ---- Large film camera – top left ---- */}
      <svg className="absolute -top-8 -left-12 w-72 h-72 text-primary/[0.12] rotate-12" viewBox="0 0 48 48" fill="none">
        <rect x="6" y="16" width="30" height="22" rx="3" fill="currentColor" />
        <circle cx="21" cy="27" r="7" fill="currentColor" opacity="0.5" />
        <circle cx="14" cy="14" r="5" fill="currentColor" />
        <circle cx="28" cy="14" r="5" fill="currentColor" />
        <rect x="33" y="19" width="8" height="6" rx="1" fill="currentColor" />
      </svg>

      {/* ---- Huge film reel – right ---- */}
      <svg className="absolute top-16 -right-20 w-80 h-80 text-primary/[0.10] -rotate-12" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="5" />
        <circle cx="50" cy="50" r="18" stroke="currentColor" strokeWidth="4" />
        <circle cx="50" cy="50" r="6" fill="currentColor" />
        <circle cx="50" cy="20" r="6" fill="currentColor" opacity="0.6" />
        <circle cx="76" cy="37" r="6" fill="currentColor" opacity="0.6" />
        <circle cx="76" cy="63" r="6" fill="currentColor" opacity="0.6" />
        <circle cx="50" cy="80" r="6" fill="currentColor" opacity="0.6" />
        <circle cx="24" cy="63" r="6" fill="currentColor" opacity="0.6" />
        <circle cx="24" cy="37" r="6" fill="currentColor" opacity="0.6" />
      </svg>

      {/* ---- Clapperboard – bottom left ---- */}
      <svg className="absolute bottom-8 -left-4 w-64 h-64 text-primary/[0.10] rotate-[-18deg]" viewBox="0 0 48 48" fill="none">
        <rect x="6" y="16" width="36" height="26" rx="2" fill="currentColor" />
        <rect x="6" y="8" width="36" height="10" rx="2" fill="currentColor" opacity="0.7" />
        <line x1="14" y1="8" x2="10" y2="18" stroke="currentColor" strokeWidth="2.5" opacity="0.4" />
        <line x1="22" y1="8" x2="18" y2="18" stroke="currentColor" strokeWidth="2.5" opacity="0.4" />
        <line x1="30" y1="8" x2="26" y2="18" stroke="currentColor" strokeWidth="2.5" opacity="0.4" />
        <line x1="38" y1="8" x2="34" y2="18" stroke="currentColor" strokeWidth="2.5" opacity="0.4" />
      </svg>

      {/* ---- Film strip – centre right ---- */}
      <svg className="absolute top-1/2 right-8 w-52 h-52 text-primary/[0.08] rotate-[30deg]" viewBox="0 0 80 40" fill="none">
        <rect x="0" y="0" width="80" height="40" rx="3" fill="currentColor" opacity="0.4" />
        <rect x="4" y="4" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="4" y="30" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="18" y="4" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="18" y="30" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="32" y="4" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="32" y="30" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="46" y="4" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="46" y="30" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="60" y="4" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="60" y="30" width="8" height="6" rx="1" fill="currentColor" opacity="0.6" />
      </svg>

      {/* ---- DVD / disc – top centre ---- */}
      <svg className="absolute top-20 left-1/3 w-44 h-44 text-primary/[0.08] rotate-6" viewBox="0 0 80 80" fill="none">
        <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="4" />
        <circle cx="40" cy="40" r="12" stroke="currentColor" strokeWidth="3" />
        <circle cx="40" cy="40" r="4" fill="currentColor" />
        <path d="M16 40a24 24 0 0 1 48 0" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
        <path d="M20 40a20 20 0 0 0 40 0" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
      </svg>

      {/* ---- Video camera – bottom right ---- */}
      <svg className="absolute bottom-16 right-4 w-56 h-56 text-primary/[0.09] rotate-[8deg]" viewBox="0 0 48 48" fill="none">
        <rect x="4" y="14" width="28" height="20" rx="4" fill="currentColor" />
        <polygon points="34,18 46,10 46,38 34,30" fill="currentColor" opacity="0.6" />
        <circle cx="18" cy="24" r="6" fill="currentColor" opacity="0.4" />
      </svg>

      {/* ---- Small film reel – centre left ---- */}
      <svg className="absolute top-2/5 left-4 w-36 h-36 text-primary/[0.07] -rotate-[20deg]" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="5" />
        <circle cx="50" cy="50" r="16" stroke="currentColor" strokeWidth="3" />
        <circle cx="50" cy="50" r="5" fill="currentColor" />
        <circle cx="50" cy="18" r="5" fill="currentColor" opacity="0.5" />
        <circle cx="78" cy="50" r="5" fill="currentColor" opacity="0.5" />
        <circle cx="50" cy="82" r="5" fill="currentColor" opacity="0.5" />
        <circle cx="22" cy="50" r="5" fill="currentColor" opacity="0.5" />
      </svg>

      {/* ---- Another film strip – far bottom ---- */}
      <svg className="absolute -bottom-6 left-1/4 w-64 h-28 text-primary/[0.06] -rotate-6" viewBox="0 0 120 30" fill="none">
        <rect width="120" height="30" rx="3" fill="currentColor" opacity="0.35" />
        <rect x="3" y="3" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="3" y="22" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="15" y="3" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="15" y="22" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="27" y="3" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="27" y="22" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="39" y="3" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="39" y="22" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="51" y="3" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="51" y="22" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="63" y="3" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
        <rect x="63" y="22" width="6" height="5" rx="1" fill="currentColor" opacity="0.6" />
      </svg>

      {/* ---- Tiny camera top-right corner ---- */}
      <svg className="absolute top-4 right-1/4 w-28 h-28 text-primary/[0.07] rotate-[-10deg]" viewBox="0 0 48 48" fill="none">
        <rect x="6" y="16" width="30" height="22" rx="3" fill="currentColor" />
        <circle cx="21" cy="27" r="5" fill="currentColor" opacity="0.4" />
        <circle cx="14" cy="14" r="4" fill="currentColor" />
        <circle cx="28" cy="14" r="4" fill="currentColor" />
      </svg>
    </div>
  );
}

export function SchrijvenBackgroundIcons() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* ---- Large quill feather – top right ---- */}
      <svg className="absolute -top-10 -right-10 w-80 h-80 text-brand-gold/[0.12] -rotate-12" viewBox="0 0 48 48" fill="none">
        <path d="M38 6C30 10 22 18 16 28C14 32 13 35 12 38L14 40C17 39 20 38 24 36C34 30 40 22 42 14C42 10 40 7 38 6Z" fill="currentColor" />
        <path d="M36 8L16 32" stroke="currentColor" strokeWidth="2" opacity="0.3" />
        <path d="M12 38L8 44L14 40" fill="currentColor" opacity="0.7" />
        <circle cx="10" cy="41" r="1.5" fill="currentColor" />
      </svg>

      {/* ---- Notebook / paper – left ---- */}
      <svg className="absolute top-24 -left-16 w-72 h-72 text-brand-gold/[0.10] rotate-6" viewBox="0 0 80 100" fill="none">
        <rect x="10" y="5" width="60" height="90" rx="4" fill="currentColor" opacity="0.5" />
        <line x1="25" y1="25" x2="60" y2="25" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="25" y1="35" x2="55" y2="35" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="25" y1="45" x2="58" y2="45" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="25" y1="55" x2="50" y2="55" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="25" y1="65" x2="56" y2="65" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <line x1="25" y1="75" x2="52" y2="75" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        {/* Spiral binding */}
        <circle cx="18" cy="20" r="3.5" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <circle cx="18" cy="35" r="3.5" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <circle cx="18" cy="50" r="3.5" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <circle cx="18" cy="65" r="3.5" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <circle cx="18" cy="80" r="3.5" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      </svg>

      {/* ---- Open book – bottom right ---- */}
      <svg className="absolute bottom-8 -right-8 w-72 h-72 text-brand-gold/[0.10] rotate-3" viewBox="0 0 100 60" fill="none">
        <path d="M50 10 Q30 5 5 15 L5 55 Q30 45 50 50 Z" fill="currentColor" opacity="0.6" />
        <path d="M50 10 Q70 5 95 15 L95 55 Q70 45 50 50 Z" fill="currentColor" opacity="0.6" />
        <line x1="50" y1="10" x2="50" y2="50" stroke="currentColor" strokeWidth="2" opacity="0.4" />
        {/* Page lines */}
        <line x1="15" y1="25" x2="42" y2="25" stroke="currentColor" strokeWidth="1" opacity="0.3" />
        <line x1="15" y1="32" x2="40" y2="32" stroke="currentColor" strokeWidth="1" opacity="0.3" />
        <line x1="58" y1="25" x2="85" y2="25" stroke="currentColor" strokeWidth="1" opacity="0.3" />
        <line x1="58" y1="32" x2="82" y2="32" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      </svg>

      {/* ---- Large pencil – centre left ---- */}
      <svg className="absolute top-1/2 left-12 w-44 h-44 text-brand-gold/[0.09] rotate-[35deg]" viewBox="0 0 60 60" fill="none">
        <rect x="22" y="2" width="10" height="42" rx="2" fill="currentColor" opacity="0.6" />
        <polygon points="22,44 32,44 27,58" fill="currentColor" opacity="0.7" />
        <rect x="22" y="2" width="10" height="7" fill="currentColor" opacity="0.4" />
      </svg>

      {/* ---- Ink drops – top centre ---- */}
      <svg className="absolute top-12 left-1/3 w-32 h-32 text-brand-gold/[0.10]" viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="18" r="10" fill="currentColor" />
        <circle cx="10" cy="32" r="5" fill="currentColor" opacity="0.6" />
        <circle cx="32" cy="30" r="4" fill="currentColor" opacity="0.4" />
        <circle cx="24" cy="36" r="2.5" fill="currentColor" opacity="0.3" />
      </svg>

      {/* ---- Paint brush – right mid ---- */}
      <svg className="absolute top-1/3 right-12 w-48 h-48 text-brand-gold/[0.08] -rotate-[25deg]" viewBox="0 0 60 60" fill="none">
        <rect x="25" y="2" width="8" height="34" rx="2" fill="currentColor" opacity="0.6" />
        <path d="M23 36 Q29 54 35 36 Z" fill="currentColor" opacity="0.7" />
        <rect x="25" y="2" width="8" height="5" rx="1" fill="currentColor" opacity="0.4" />
      </svg>

      {/* ---- Scroll / paper roll – bottom left ---- */}
      <svg className="absolute bottom-20 left-8 w-40 h-40 text-brand-gold/[0.08] -rotate-12" viewBox="0 0 60 80" fill="none">
        <rect x="10" y="8" width="40" height="64" rx="3" fill="currentColor" opacity="0.4" />
        <ellipse cx="30" cy="8" rx="20" ry="6" fill="currentColor" opacity="0.5" />
        <ellipse cx="30" cy="72" rx="20" ry="6" fill="currentColor" opacity="0.5" />
        <line x1="18" y1="22" x2="42" y2="22" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
        <line x1="18" y1="30" x2="40" y2="30" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
        <line x1="18" y1="38" x2="38" y2="38" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
      </svg>

      {/* ---- Second quill – bottom mid ---- */}
      <svg className="absolute bottom-4 left-1/2 w-36 h-36 text-brand-gold/[0.07] rotate-[20deg]" viewBox="0 0 48 48" fill="none">
        <path d="M38 6C30 10 22 18 16 28C14 32 13 35 12 38L14 40C17 39 20 38 24 36C34 30 40 22 42 14C42 10 40 7 38 6Z" fill="currentColor" />
        <path d="M12 38L8 44L14 40" fill="currentColor" opacity="0.6" />
      </svg>

      {/* ---- Open envelope / letter – top right area ---- */}
      <svg className="absolute top-8 right-1/4 w-32 h-32 text-brand-gold/[0.07] rotate-[10deg]" viewBox="0 0 60 40" fill="none">
        <rect x="5" y="10" width="50" height="28" rx="3" fill="currentColor" opacity="0.5" />
        <path d="M5 10 L30 26 L55 10" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      </svg>
    </div>
  );
}
