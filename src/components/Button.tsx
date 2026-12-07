"use client";

import { forwardRef, ButtonHTMLAttributes, useId } from "react";
import { z } from "zod";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

const ButtonSchema = z.object({
  variant: z.enum(["primary", "secondary", "ghost", "destructive"]).optional(),
  size: z.enum(["sm", "md", "lg"]).optional(),
  loading: z.boolean().optional(),
  disabled: z.boolean().optional(),
  fullWidth: z.boolean().optional(),
  children: z.any(),
  onClick: z.function().returns(z.void()).optional(),
  type: z.enum(["button", "submit", "reset"]).optional(),
  "aria-label": z.string().optional(),
  "aria-describedby": z.string().optional(),
  "aria-expanded": z.boolean().optional(),
  "aria-haspopup": z.union([z.boolean(), z.enum(["menu", "listbox", "tree", "dialog", "grid"])]).optional(),
  "aria-controls": z.string().optional(),
  "aria-pressed": z.boolean().optional(),
});

type ButtonProps = z.infer<typeof ButtonSchema> & ButtonHTMLAttributes<HTMLButtonElement>;

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: "var(--color-brand-primary)",
    color: "var(--color-text-inverse)",
    border: "1px solid var(--color-brand-primary)",
  },
  secondary: {
    backgroundColor: "var(--color-surface-secondary)",
    color: "var(--color-text-primary)",
    border: "1px solid var(--color-border-primary)",
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--color-brand-primary)",
    border: "1px solid transparent",
  },
  destructive: {
    backgroundColor: "var(--color-semantic-error)",
    color: "var(--color-text-inverse)",
    border: "1px solid var(--color-semantic-error)",
  },
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: {
    padding: "var(--spacing-2) var(--spacing-3)",
    fontSize: "var(--font-size-body-sm)",
    gap: "var(--spacing-2)",
  },
  md: {
    padding: "var(--spacing-3) var(--spacing-5)",
    fontSize: "var(--font-size-body)",
    gap: "var(--spacing-2)",
  },
  lg: {
    padding: "var(--spacing-4) var(--spacing-8)",
    fontSize: "var(--font-size-body-lg)",
    gap: "var(--spacing-3)",
  },
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled = false,
      fullWidth = false,
      children,
      onClick,
      type = "button",
      "aria-label": ariaLabel,
      "aria-describedby": ariaDescribedBy,
      "aria-expanded": ariaExpanded,
      "aria-haspopup": ariaHasPopup,
      "aria-controls": ariaControls,
      "aria-pressed": ariaPressed,
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || loading;
    const baseStyle: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "inherit",
      fontWeight: 500,
      lineHeight: 1,
      borderRadius: "var(--radius-md)",
      cursor: isDisabled ? "not-allowed" : "pointer",
      transition: "all var(--transition-fast)",
      outline: "none",
      width: fullWidth ? "100%" : "auto",
      opacity: isDisabled ? 0.6 : 1,
      textDecoration: "none",
      whiteSpace: "nowrap",
      userSelect: "none",
      ...variantStyles[variant],
      ...sizeStyles[size],
    };

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!isDisabled) {
        onClick?.(e);
      }
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        onClick={handleClick}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-expanded={ariaExpanded}
        aria-haspopup={ariaHasPopup}
        aria-controls={ariaControls}
        aria-pressed={ariaPressed}
        aria-disabled={isDisabled ? "true" : "false"}
        aria-busy={loading ? "true" : "false"}
        style={baseStyle}
        {...rest}
      >
        {loading && (
          <span
            role="status"
            aria-label="Loading"
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              padding: 0,
              margin: -1,
              overflow: "hidden",
              clip: "rect(0,0,0,0)",
              whiteSpace: "nowrap",
              border: 0,
            }}
          >
            Loading
          </span>
        )}
        {loading && (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{
              animation: "spin 1s linear infinite",
              marginRight: "var(--spacing-2)",
            }}
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
          </svg>
        )}
        {children}
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </button>
    );
  }
);

Button.displayName = "Button";

export type { ButtonProps };