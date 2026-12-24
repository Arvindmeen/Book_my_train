import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/cn';
import { setThemePreference, useTheme } from '@/lib/theme';

const OPTIONS = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

/** Three-way theme picker (System / Light / Dark). Icon-only; each option is labelled for screen readers. */
export function ThemeSwitch({ className }) {
  const { preference } = useTheme();
  // Radio-group keyboard pattern: one tab stop, arrow keys move (and apply) the selection.
  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = OPTIONS.findIndex((o) => o.value === preference);
    const next = (index + step + OPTIONS.length) % OPTIONS.length;
    setThemePreference(OPTIONS[next].value);
    event.currentTarget.parentElement.querySelectorAll('[role="radio"]')[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label="Theme" className={cn('inline-flex rounded-full border border-line bg-surface-subtle p-0.5', className)}>
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const selected = preference === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            title={label}
            onClick={() => setThemePreference(value)}
            onKeyDown={onKeyDown}
            className={cn(
              'grid size-8 place-items-center rounded-full transition-colors',
              selected ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink',
            )}
          >
            <Icon className="size-4" aria-hidden />
            <span className="sr-only">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
