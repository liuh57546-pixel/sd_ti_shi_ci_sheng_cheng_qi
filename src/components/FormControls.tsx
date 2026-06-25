import type { MouseEvent, ReactNode } from 'react';

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-ink">
      <span>{label}</span>
      {children}
      {hint ? <span className="text-xs font-normal text-muted">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  'w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10';

export const selectClass = inputClass;
export const textareaClass = `${inputClass} min-h-[220px] resize-y leading-6`;

export function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled,
}: {
  children: ReactNode;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
}) {
  const styles = {
    primary: 'bg-brand text-white hover:bg-teal-800',
    secondary: 'bg-ink text-white hover:bg-black',
    ghost: 'border border-line bg-white text-ink hover:bg-panel',
    danger: 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
  };
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed ${
        disabled ? 'border border-line bg-slate-100 text-slate-400 hover:bg-slate-100' : styles[variant]
      }`}
    >
      {children}
    </button>
  );
}
