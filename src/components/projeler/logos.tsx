/** Wordmarks for QualiFi Lab projects. Each project keeps its own identity, separate from QualiFi's. */

export function SpotraLogo({ className = "h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 64" className={className} role="img" aria-label="Spotra">
      {/* A sticker with a peeled corner: ads placed on real surfaces. */}
      <path d="M6 6h196l12 12v40H6z" fill="#111111" />
      <path d="M202 6v12h12z" fill="#FF3B30" />
      <text x="20" y="46" fill="#FFD400" fontFamily="'Schibsted Grotesk Variable', system-ui, sans-serif" fontWeight="800" fontSize="36" letterSpacing="2">
        SPOTRA
      </text>
    </svg>
  );
}

export function AkisLogo({ className = "h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 64" className={className} role="img" aria-label="Akış">
      {/* A lane line that turns into a smooth wave: traffic that flows instead of stopping. */}
      <path d="M4 44h14M26 44h14" stroke="#C9D4DF" strokeWidth="4" strokeLinecap="round" />
      <path d="M48 44c10 0 12-24 24-24s14 24 24 24" fill="none" stroke="#2EE59D" strokeWidth="5" strokeLinecap="round" />
      <text x="106" y="47" fill="#E8EEF4" fontFamily="'Onest Variable', system-ui, sans-serif" fontWeight="650" fontSize="32">
        akış
      </text>
    </svg>
  );
}

export function NefesLogo({ className = "h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 64" className={className} role="img" aria-label="Nefes">
      {/* Two air currents with a small traffic-light dot between them: cleaner air at the intersection. */}
      <path d="M6 24c12-10 24 10 36 0s16-6 18-2" fill="none" stroke="#06D6A0" strokeWidth="4" strokeLinecap="round" />
      <path d="M6 42c12-10 24 10 36 0s16-6 18-2" fill="none" stroke="#073B4C" strokeWidth="4" strokeLinecap="round" opacity=".55" />
      <circle cx="30" cy="32" r="4.5" fill="#FF6B6B" />
      <text x="72" y="44" fill="#073B4C" fontFamily="'Onest Variable', system-ui, sans-serif" fontWeight="700" fontSize="30" letterSpacing=".5">
        nefes
      </text>
    </svg>
  );
}

export function LabMark({ className = "h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} role="img" aria-label="QualiFi Lab">
      <path d="M15 5h10M17 5v10L7 32a3 3 0 0 0 2.6 4.5h20.8A3 3 0 0 0 33 32L23 15V5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M11 27h18l3 5.5H8z" fill="currentColor" opacity=".35" />
    </svg>
  );
}
