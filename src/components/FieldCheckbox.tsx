"use client";

import { forwardRef, InputHTMLAttributes, useId } from "react";
import { z } from "zod";

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- referenced through z.infer
const FieldCheckboxSchema = z.object({
  checked: z.boolean().optional(),
  defaultChecked: z.boolean().optional(),
  required: z.boolean().optional(),
  disabled: z.boolean().optional(),
  readOnly: z.boolean().optional(),
  error: z.string().optional(),
  hint: z.string().optional(),
  label: z.string().optional(),
  name: z.string().optional(),
  id: z.string().optional(),
  value: z.string().optional(),
  indeterminate: z.boolean().optional(),
  "aria-describedby": z.string().optional(),
  "aria-label": z.string().optional(),
  "aria-labelledby": z.string().optional(),
});

type FieldCheckboxProps = z.infer<typeof FieldCheckboxSchema> & {
  onChange?: (v: boolean) => void;
  onBlur?: (v: boolean) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "onBlur">;

export const FieldCheckbox = forwardRef<HTMLInputElement, FieldCheckboxProps>(
  (
    {
      checked,
      defaultChecked = false,
      onChange,
      onBlur,
      required = false,
      disabled = false,
      readOnly = false,
      error,
      hint,
      label,
      name,
      id: providedId,
      value = "on",
      indeterminate = false,
      "aria-describedby": ariaDescribedBy,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const errorId = error ? `${id}-error` : undefined;
    const hintId = hint ? `${id}-hint` : undefined;
    const describedBy = [ariaDescribedBy, errorId, hintId].filter(Boolean).join(" ") || undefined;
    const isChecked = checked ?? defaultChecked;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!readOnly) {
        onChange?.(e.target.checked);
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      onBlur?.(e.target.checked);
    };

    const checkboxRef = (el: HTMLInputElement | null) => {
      if (el && ref) {
        if (typeof ref === "function") ref(el);
        else ref.current = el;
      }
      if (el && indeterminate) {
        el.indeterminate = true;
      }
    };

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--spacing-3)" }}>
          <label
            htmlFor={id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--spacing-3)",
              cursor: disabled || readOnly ? "not-allowed" : "pointer",
              flex: 1,
            }}
          >
            <span
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "20px",
                height: "20px",
                flexShrink: 0,
                border: "2px solid",
                borderColor: error
                  ? "var(--color-border-error)"
                  : isChecked
                    ? "var(--color-brand-primary)"
                    : "var(--color-border-primary)",
                borderRadius: "var(--radius-sm)",
                backgroundColor: isChecked ? "var(--color-brand-primary)" : "transparent",
                transition: "all var(--transition-fast)",
                opacity: disabled || readOnly ? 0.6 : 1,
              }}
              aria-hidden="true"
            >
              {isChecked && !indeterminate && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-text-inverse)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
              {indeterminate && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-text-inverse)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              )}
            </span>
            {label && (
              <span
                style={{
                  fontSize: "var(--font-size-body)",
                  lineHeight: "var(--line-height-body)",
                  color: disabled || readOnly ? "var(--color-text-disabled)" : "var(--color-text-primary)",
                  userSelect: "none",
                }}
              >
                {label}
              </span>
            )}
          </label>
        </div>
        <input
          ref={checkboxRef}
          type="checkbox"
          id={id}
          name={name}
          checked={checked}
          defaultChecked={checked === undefined ? defaultChecked : undefined}
          onChange={handleChange}
          onBlur={handleBlur}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          value={value}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-required={required ? "true" : "false"}
          aria-disabled={disabled ? "true" : "false"}
          aria-checked={indeterminate ? "mixed" : undefined}
          aria-readonly={readOnly ? "true" : "false"}
          style={{
            position: "absolute",
            opacity: 0,
            width: 0,
            height: 0,
            pointerEvents: "none",
          }}
          {...rest}
        />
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
              marginLeft: "calc(20px + var(--spacing-3))",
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
          <span
            id={hintId}
            style={{
              fontSize: "var(--font-size-caption)",
              color: "var(--color-text-tertiary)",
              marginLeft: "calc(20px + var(--spacing-3))",
            }}
          >
            {hint}
          </span>
        )}
      </div>
    );
  },
);

FieldCheckbox.displayName = "FieldCheckbox";

export type { FieldCheckboxProps };
