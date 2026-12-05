interface BrandMarkProps {
  className?: string;
  /** Show the word mark next to the symbol */
  withName?: boolean;
  /** Colour scheme for the word mark */
  tone?: 'dark' | 'light';
}

/**
 * NeuroRecover symbol: a wrist node fanning out to five tracked fingertips,
 * the same skeleton the camera draws during a session.
 */
export function BrandSymbol({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#0e2433" />
      <g stroke="#82b4c5" strokeWidth="1.6" strokeLinecap="round">
        <path d="M16 25 8.5 15.5M16 25l-3-13M16 25V9.5M16 25l3.2-12.6M16 25l6.8-8.6" />
      </g>
      <g fill="#ffcb47">
        <circle cx="8.5" cy="15.5" r="2" />
        <circle cx="13" cy="12" r="2" />
        <circle cx="16" cy="9.5" r="2" />
        <circle cx="19.2" cy="12.4" r="2" />
        <circle cx="22.8" cy="16.4" r="2" />
      </g>
      <circle cx="16" cy="25" r="2.4" fill="#fff" />
    </svg>
  );
}

export function BrandMark({ className = '', withName = true, tone = 'dark' }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandSymbol className={`w-9 h-9 rounded-[9px] ${tone === 'light' ? 'ring-1 ring-primary-600' : ''}`} />
      {withName && (
        <span
          className={`font-sans font-bold text-[1.15rem] tracking-[-0.01em] ${
            tone === 'dark' ? 'text-primary-900' : 'text-white'
          }`}
        >
          NeuroRecover
        </span>
      )}
    </span>
  );
}
