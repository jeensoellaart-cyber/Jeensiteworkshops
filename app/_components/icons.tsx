// Vintage film camera icon (retro reel camera)
export function FilmCameraIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Camera body */}
      <rect x="6" y="16" width="30" height="22" rx="3" fill="currentColor" opacity="0.15" />
      <rect x="6" y="16" width="30" height="22" rx="3" stroke="currentColor" strokeWidth="2.5" />
      {/* Lens */}
      <circle cx="21" cy="27" r="7" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="21" cy="27" r="3" fill="currentColor" opacity="0.3" />
      {/* Film reels on top */}
      <circle cx="14" cy="14" r="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="14" cy="14" r="1.5" fill="currentColor" />
      <circle cx="28" cy="14" r="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="28" cy="14" r="1.5" fill="currentColor" />
      {/* Film strip connecting reels */}
      <line x1="19" y1="14" x2="23" y2="14" stroke="currentColor" strokeWidth="1.5" />
      {/* Viewfinder */}
      <rect x="33" y="19" width="8" height="6" rx="1" stroke="currentColor" strokeWidth="2" />
      <line x1="41" y1="22" x2="44" y2="20" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

// Vintage writing/quill pencil icon
export function WritingPenIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Quill feather */}
      <path
        d="M38 6C30 10 22 18 16 28C14 32 13 35 12 38L14 40C17 39 20 38 24 36C34 30 40 22 42 14C42 10 40 7 38 6Z"
        fill="currentColor"
        opacity="0.12"
      />
      <path
        d="M38 6C30 10 22 18 16 28C14 32 13 35 12 38L14 40C17 39 20 38 24 36C34 30 40 22 42 14C42 10 40 7 38 6Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Quill center spine */}
      <path d="M36 8L16 32" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      {/* Nib / pen tip */}
      <path
        d="M12 38L8 44L14 40"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="41" r="1" fill="currentColor" />
      {/* Ink drops */}
      <circle cx="7" cy="44" r="1.5" fill="currentColor" opacity="0.4" />
      {/* Paper lines suggestion */}
      <line x1="4" y1="42" x2="8" y2="46" stroke="currentColor" strokeWidth="1" opacity="0.3" />
    </svg>
  );
}
