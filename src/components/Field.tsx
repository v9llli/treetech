import { useId, type ReactNode } from 'react';

interface Aria { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined }

export function Field({ label, error, hint, wide, children }: { label: string; error?: string; hint?: string; wide?: boolean; children: (aria: Aria) => ReactNode }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={wide ? 'field field-wide' : 'field'}>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': describedBy })}
      {hint && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      <span className="error" id={`${id}-error`}>{error}</span>
    </div>
  );
}

/** Moves the keyboard to the first field that failed validation. */
export const focusFirstInvalid = (form: HTMLElement) =>
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
