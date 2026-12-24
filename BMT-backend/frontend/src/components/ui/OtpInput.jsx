import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';

/**
 * Segmented one-time-code input.
 * Supports typing, backspace, arrow keys, paste of the whole code and SMS/e-mail autofill.
 * Calls `onComplete(code)` once every box is filled.
 */
export function OtpInput({ length = 6, value, onChange, onComplete, disabled, invalid, autoFocus, label = 'Verification code' }) {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  // After a rejected code the boxes are cleared: put the caret back so the traveller can retype at once.
  useEffect(() => {
    if (invalid && !disabled && !value) refs.current[0]?.focus();
  }, [invalid, disabled, value]);

  const commit = (next) => {
    const code = next.slice(0, length);
    onChange(code);
    if (code.length === length && !code.includes(' ')) onComplete?.(code);
  };

  const focusAt = (index) => refs.current[Math.max(0, Math.min(length - 1, index))]?.focus();

  const handleChange = (index, raw) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) return;
    if (clean.length > 1) {
      // Paste or autofill of several digits at once.
      const merged = (value.slice(0, index) + clean).slice(0, length);
      commit(merged);
      focusAt(merged.length);
      return;
    }
    const chars = digits.slice();
    chars[index] = clean;
    commit(chars.join('').trimEnd());
    focusAt(index + 1);
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const chars = digits.slice();
      if (chars[index]) {
        chars[index] = '';
      } else if (index > 0) {
        chars[index - 1] = '';
        focusAt(index - 1);
      }
      onChange(chars.join('').trimEnd());
    } else if (event.key === 'ArrowLeft') {
      focusAt(index - 1);
    } else if (event.key === 'ArrowRight') {
      focusAt(index + 1);
    }
  };

  return (
    <div role="group" aria-label={label} className={cn('flex justify-between gap-2', invalid && 'animate-shake')}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => (refs.current[index] = el)}
          value={digit}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onFocus={(e) => {
            // Keep the code contiguous: never let the caret land past the first empty box.
            if (index > value.length) focusAt(value.length);
            else e.target.select();
          }}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          autoFocus={autoFocus && index === 0}
          disabled={disabled}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          className={cn(
            'h-14 w-full min-w-0 max-w-14 rounded-xl border bg-surface text-center text-xl font-semibold text-ink tabular',
            'outline-none transition-[border-color,box-shadow,transform] duration-150 focus:border-brand-500 focus:shadow-focus',
            digit && 'border-brand-300 bg-brand-50/40',
            invalid ? 'border-rose-400' : !digit && 'border-line',
            'disabled:opacity-60',
          )}
        />
      ))}
    </div>
  );
}
