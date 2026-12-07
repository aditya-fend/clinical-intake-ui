"use client";

import { Button } from "./Button";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
  size?: "sm" | "md" | "lg";
  illustration?: React.ReactNode;
}

const sizeStyles: Record<"sm" | "md" | "lg", React.CSSProperties & { iconSize: number }> = {
  sm: { padding: "var(--spacing-4)", gap: "var(--spacing-2)", iconSize: 32 },
  md: { padding: "var(--spacing-8)", gap: "var(--spacing-4)", iconSize: 64 },
  lg: { padding: "var(--spacing-12)", gap: "var(--spacing-6)", iconSize: 96 },
};

const defaultIcons: Record<string, React.ReactNode> = {
  empty: (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-text-tertiary)"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <line x1="9" y1="9" x2="15" y2="15" />
      <line x1="15" y1="9" x2="9" y2="15" />
    </svg>
  ),
  error: (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-semantic-error)"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  search: (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-text-tertiary)"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  inbox: (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-text-tertiary)"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  ),
  offline: (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-semantic-warning)"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
      <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
      <path d="M10.71 5.05A16 16 0 0 1 22.58 9" />
      <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
      <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
      <line x1="12" y1="20" x2="12.01" y2="20" />
    </svg>
  ),
};

export function EmptyState({
  title,
  description,
  icon,
  action,
  secondaryAction,
  size = "md",
  illustration,
}: EmptyStateProps) {
  const styles = sizeStyles[size];
  const iconSize = styles.iconSize;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: styles.padding,
        gap: styles.gap,
        background: "var(--color-surface-secondary)",
        border: "1px solid var(--color-border-primary)",
        borderRadius: "var(--radius-lg)",
      }}
      role="status"
      aria-live="polite"
    >
      {illustration || icon || (
        <div
          style={{
            width: iconSize,
            height: iconSize,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--color-text-tertiary)",
          }}
          aria-hidden="true"
        >
          {defaultIcons.empty}
        </div>
      )}
      <div>
        <h3
          style={{
            margin: "0 0 var(--spacing-2)",
            fontSize: size === "sm" ? "var(--font-size-h4)" : "var(--font-size-h3)",
            color: "var(--color-text-primary)",
          }}
        >
          {title}
        </h3>
        {description && (
          <p
            style={{
              margin: 0,
              fontSize: size === "sm" ? "var(--font-size-body-sm)" : "var(--font-size-body)",
              color: "var(--color-text-secondary)",
              maxWidth: "360px",
            }}
          >
            {description}
          </p>
        )}
      </div>
      {(action || secondaryAction) && (
        <div
          style={{
            display: "flex",
            gap: "var(--spacing-3)",
            flexWrap: "wrap",
            justifyContent: "center",
            marginTop: "var(--spacing-2)",
          }}
        >
          {secondaryAction && (
            <Button variant="secondary" onClick={secondaryAction.onClick} size={size === "sm" ? "sm" : "md"}>
              {secondaryAction.label}
            </Button>
          )}
          {action && (
            <Button variant="primary" onClick={action.onClick} size={size === "sm" ? "sm" : "md"}>
              {action.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
  onDismiss,
  size = "md",
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <EmptyState
      title={title}
      description={description}
      icon={defaultIcons.error}
      size={size}
      action={onRetry ? { label: "Try Again", onClick: onRetry } : undefined}
      secondaryAction={onDismiss ? { label: "Dismiss", onClick: onDismiss } : undefined}
    />
  );
}

export function LoadingState({
  title = "Loading...",
  description,
  size = "md",
}: {
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <EmptyState
      title={title}
      description={description}
      icon={
        <svg
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-brand-primary)"
          strokeWidth="2"
          aria-hidden="true"
          style={{ animation: "spin 1s linear infinite" }}
        >
          <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
          <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </svg>
      }
      size={size}
    />
  );
}
