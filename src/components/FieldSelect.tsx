"use client";

import { forwardRef, SelectHTMLAttributes, useId } from "react";
import { z } from "zod";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- referenced through z.infer
const FieldSelectSchema = z.object({
  value: z.string().optional(),
  defaultValue: z.string().optional(),
  required: z.boolean().optional(),
  disabled: z.boolean().optional(),
  placeholder: z.string().optional(),
  error: z.string().optional(),
  hint: z.string().optional(),
  label: z.string().optional(),
  name: z.string().optional(),
  id: z.string().optional(),
  options: z.array(z.object({ value: z.string(), label: z.string(), disabled: z.boolean().optional() })),
  autoComplete: z.string().optional(),
  multiple: z.boolean().optional(),
  "aria-describedby": z.string().optional(),
  "aria-label": z.string().optional(),
  "aria-labelledby": z.string().optional(),
});

type FieldSelectProps = z.infer<typeof FieldSelectSchema> & {
  onChange?: (v: string) => void;
  onBlur?: (v: string) => void;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange" | "onBlur">;

export const FieldSelect = forwardRef<HTMLSelectElement, FieldSelectProps>(
  (
    {
      value,
      defaultValue,
      onChange,
      onBlur,
      required = false,
      disabled = false,
      placeholder,
      error,
      hint,
      label,
      name,
      id: providedId,
      options = [],
      autoComplete,
      multiple = false,
      "aria-describedby": ariaDescribedBy,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const errorId = error ? `${id}-error` : undefined;
    const hintId = hint ? `${id}-hint` : undefined;
    const describedBy = [ariaDescribedBy, errorId, hintId].filter(Boolean).join(" ") || undefined;

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = multiple
        ? Array.from(e.target.selectedOptions)
            .map((o) => o.value)
            .join(",")
        : e.target.value;
      onChange?.(val);
    };

    const handleBlur = (e: React.FocusEvent<HTMLSelectElement>) => {
      const val = multiple
        ? Array.from(e.target.selectedOptions)
            .map((o) => o.value)
            .join(",")
        : e.target.value;
      onBlur?.(val);
    };
    const valueProps = multiple ? {} : value !== undefined ? { value } : { defaultValue: defaultValue ?? "" };

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2)" }}>
        {label && (
          <label
            htmlFor={id}
            style={{
              fontSize: "var(--font-size-body-sm)",
              fontWeight: 500,
              color: "var(--color-text-primary)",
            }}
          >
            {label}
            {required && (
              <span style={{ color: "var(--color-semantic-error)", marginLeft: "var(--spacing-1)" }} aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          name={name}
          {...valueProps}
          onChange={handleChange}
          onBlur={handleBlur}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          multiple={multiple}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-required={required ? "true" : "false"}
          aria-disabled={disabled ? "true" : "false"}
          style={
            {
              padding: "var(--spacing-3) var(--spacing-4)",
              fontSize: "var(--font-size-body)",
              lineHeight: "var(--line-height-body)",
              fontFamily: "inherit",
              border: "1px solid",
              borderColor: error ? "var(--color-border-error)" : "var(--color-border-primary)",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--color-surface-primary)",
              color: "var(--color-text-primary)",
              width: "100%",
              boxSizing: "border-box",
              transition: "border-color var(--transition-fast), box-shadow var(--transition-fast)",
              outline: "none",
              opacity: disabled ? 0.6 : 1,
              cursor: disabled ? "not-allowed" : "pointer",
              appearance: "none",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right var(--spacing-3) center",
              paddingRight: "var(--spacing-10)",
            } as React.CSSProperties
          }
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <span
            id={errorId}
            role="alert"
            style={{
              fontSize: "var(--font-size-body-sm)",
              color: "var(--color-semantic-error)",
              display: "flex",
              alignItems: "center",
              gap: "var(--spacing-1)",
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </span>
        )}
        {hint && !error && (
          <span id={hintId} style={{ fontSize: "var(--font-size-caption)", color: "var(--color-text-tertiary)" }}>
            {hint}
          </span>
        )}
      </div>
    );
  },
);

FieldSelect.displayName = "FieldSelect";

export type { FieldSelectProps };
