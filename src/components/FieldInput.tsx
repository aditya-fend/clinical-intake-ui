"use client";

import { forwardRef, InputHTMLAttributes, useId } from "react";
import { z } from "zod";

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- referenced through z.infer
const FieldInputSchema = z.object({
  value: z.string().optional(),
  defaultValue: z.string().optional(),
  required: z.boolean().optional(),
  disabled: z.boolean().optional(),
  readOnly: z.boolean().optional(),
  placeholder: z.string().optional(),
  type: z.enum(["text", "email", "password", "number", "tel", "url", "date", "search"]).optional(),
  error: z.string().optional(),
  hint: z.string().optional(),
  label: z.string().optional(),
  name: z.string().optional(),
  id: z.string().optional(),
  autoComplete: z.string().optional(),
  min: z.string().optional(),
  max: z.string().optional(),
  step: z.string().optional(),
  pattern: z.string().optional(),
  maxLength: z.number().optional(),
  minLength: z.number().optional(),
  "aria-describedby": z.string().optional(),
  "aria-label": z.string().optional(),
  "aria-labelledby": z.string().optional(),
  onChange: z.custom<(v: string) => void>().optional(),
  onBlur: z.custom<(v: string) => void>().optional(),
});

type FieldInputProps = z.infer<typeof FieldInputSchema> & {
  onChange?: (v: string) => void;
  onBlur?: (v: string) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "onBlur">;

export const FieldInput = forwardRef<HTMLInputElement, FieldInputProps>(
  (
    {
      value,
      defaultValue,
      onChange,
      onBlur,
      required = false,
      disabled = false,
      readOnly = false,
      placeholder,
      type = "text",
      error,
      hint,
      label,
      name,
      id: providedId,
      autoComplete,
      min,
      max,
      step,
      pattern,
      maxLength,
      minLength,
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e.target.value);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      onBlur?.(e.target.value);
    };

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
        <input
          ref={ref}
          id={id}
          name={name}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          onBlur={handleBlur}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={placeholder}
          type={type}
          autoComplete={autoComplete}
          min={min}
          max={max}
          step={step}
          pattern={pattern}
          maxLength={maxLength}
          minLength={minLength}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-required={required ? "true" : "false"}
          aria-disabled={disabled ? "true" : "false"}
          aria-readonly={readOnly ? "true" : "false"}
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
              opacity: disabled || readOnly ? 0.6 : 1,
              cursor: disabled ? "not-allowed" : readOnly ? "default" : "text",
            } as React.CSSProperties
          }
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

FieldInput.displayName = "FieldInput";

export type { FieldInputProps };
