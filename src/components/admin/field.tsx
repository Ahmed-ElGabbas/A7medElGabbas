"use client";

/**
 * Small form primitives shared by the projects/certificates/media managers.
 *
 * Deliberately hand-rolled rather than pulled from the shadcn set: the admin
 * wants a roomier density than the public site's h-8 controls, and keeping the
 * classes here means one place to restyle every field later.
 */

import { useEffect } from "react";
import { toast } from "sonner";

export const inputClass =
  "min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-[0.9375rem] outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground focus:ring-1 focus:ring-foreground disabled:opacity-60";

export const labelClass = "eyebrow block text-foreground";

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className={labelClass} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint ? <p className="text-[0.8125rem] leading-snug text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={inputClass}
    />
  );
}

export function TextArea({
  id,
  value,
  onChange,
  rows = 4,
  placeholder,
  disabled,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <textarea
      id={id}
      value={value}
      rows={rows}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={`${inputClass} resize-y`}
    />
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[var(--foreground)]"
      />
      <span>{label}</span>
    </label>
  );
}

/**
 * Comma-separated list editor for text[] columns (technologies, skills).
 * Keeping it a plain string in local state avoids re-rendering a chip editor on
 * every keystroke; the split happens on save.
 */
export function ListField({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <TextInput
        value={value.join(", ")}
        placeholder={placeholder}
        onChange={(next) =>
          onChange(
            next
              .split(",")
              .map((part) => part.trim())
              .filter(Boolean),
          )
        }
      />
    </Field>
  );
}

/**
 * "Saved" messages are toasts: they confirm and leave, wherever on the page
 * the save button was. Named and shaped like the state setter it replaced.
 */
export function notify(message: string | null) {
  if (message) toast.success(message);
}

/**
 * Errors stay on the page until they are fixed, and are also raised as a toast
 * because the note sits at the top while the form that failed may be far below.
 */
export function ErrorNote({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof children === "string" && children) toast.error(children);
  }, [children]);

  if (!children) return null;
  return (
    <p
      role="alert"
      className="mb-4 rounded-lg border border-destructive px-3 py-2.5 text-sm font-medium text-destructive"
    >
      {children}
    </p>
  );
}

export function SuccessNote({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="status" className="mb-4 inline-block rounded-lg bg-marker px-3 py-2 text-sm font-medium text-marker-foreground">
      {children}
    </p>
  );
}