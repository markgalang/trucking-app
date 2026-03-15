import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

import { cn } from '@/utils/cn';

interface FieldShellProps {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

function FieldShell({ label, hint, error, children }: FieldShellProps) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-text">{label}</span>
      {children}
      {error ? <span className="text-xs text-alert">{error}</span> : hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

type InputFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function InputField({ label, hint, error, className, ...props }: InputFieldProps) {
  return (
    <FieldShell label={label} hint={hint} error={error}>
      <input
        className={cn(
          'h-11 rounded-xl border border-border bg-surfaceAlt/60 px-3 text-sm text-text outline-none transition placeholder:text-muted focus:border-accent focus:bg-surface',
          className,
        )}
        {...props}
      />
    </FieldShell>
  );
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function SelectField({ label, hint, error, className, children, ...props }: SelectFieldProps) {
  return (
    <FieldShell label={label} hint={hint} error={error}>
      <select
        className={cn(
          'h-11 rounded-xl border border-border bg-surfaceAlt/60 px-3 text-sm text-text outline-none transition focus:border-accent focus:bg-surface',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextareaField({ label, hint, error, className, ...props }: TextareaFieldProps) {
  return (
    <FieldShell label={label} hint={hint} error={error}>
      <textarea
        className={cn(
          'min-h-28 rounded-xl border border-border bg-surfaceAlt/60 px-3 py-2.5 text-sm text-text outline-none transition placeholder:text-muted focus:border-accent focus:bg-surface',
          className,
        )}
        {...props}
      />
    </FieldShell>
  );
}
