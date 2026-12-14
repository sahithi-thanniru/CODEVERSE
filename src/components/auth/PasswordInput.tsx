"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface PasswordInputProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string | null;
  disabled?: boolean;
}

export function PasswordInput({
  id,
  name,
  label,
  value,
  onChange,
  placeholder = "••••••••",
  autoComplete = "current-password",
  error,
  disabled = false,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
      >
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-xs border bg-[var(--cv-surface)] px-4 py-3 pr-11 text-sm text-[var(--cv-text)] placeholder:text-[var(--cv-muted)]/60 transition-colors focus:outline-none disabled:opacity-60 ${
            error
              ? "border-rose-400 focus:border-rose-500"
              : "border-[var(--cv-border-strong)] focus:border-[var(--cv-rose)]"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          disabled={disabled}
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-[var(--cv-muted)] transition-colors hover:text-[var(--cv-rose)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cv-rose)]"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-700">{error}</p>
      )}
    </div>
  );
}
