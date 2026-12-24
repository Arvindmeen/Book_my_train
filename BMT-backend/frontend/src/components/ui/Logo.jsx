import { cn } from '@/lib/cn';

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('size-8', className)}>
      <rect width="32" height="32" rx="9" className="fill-brand-600" />
      <path d="M10 8.5h8.25a4.25 4.25 0 0 1 0 8.5H10z" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M10 17h9.25a3.75 3.75 0 0 1 0 7.5H10z" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="10" cy="8.5" r="1.3" fill="#fff" />
    </svg>
  );
}

export function Logo({ className }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="text-[17px] font-semibold tracking-tight text-ink" aria-hidden>
        Book<span className="text-brand-600 dark:text-brand-400">My</span>Train
      </span>
      <span className="sr-only">Book My Train</span>
    </span>
  );
}
