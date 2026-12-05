import { Link } from 'react-router-dom';

/** Consistent "back" link used at the top of inner pages. */
export function BackLink({ to = '/app', label }: { to?: string; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 text-warm-600 font-semibold hover:text-primary-900 transition-colors mb-3"
    >
      <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M16 10H5M9 5l-5 5 5 5" />
      </svg>
      {label}
    </Link>
  );
}
