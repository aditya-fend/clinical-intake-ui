"use client";

export type ReviewState = "pending" | "review" | "approved" | "escalated" | "rejected";

export interface ReviewStateIndicatorProps {
  state: ReviewState;
  label?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
}

const stateStyles: Record<ReviewState, React.CSSProperties> = {
  pending: {
    background: "var(--color-semantic-info-bg)",
    color: "var(--color-semantic-info)",
    borderColor: "var(--color-semantic-info)",
  },
  review: {
    background: "var(--color-semantic-warning-bg)",
    color: "var(--color-semantic-warning)",
    borderColor: "var(--color-semantic-warning)",
  },
  approved: {
    background: "var(--color-semantic-success-bg)",
    color: "var(--color-semantic-success)",
    borderColor: "var(--color-semantic-success)",
  },
  escalated: {
    background: "var(--color-semantic-error-bg)",
    color: "var(--color-semantic-error)",
    borderColor: "var(--color-semantic-error)",
  },
  rejected: {
    background: "var(--color-semantic-error-bg)",
    color: "var(--color-semantic-error)",
    borderColor: "var(--color-semantic-error)",
  },
};

const stateIcons: Record<ReviewState, React.ReactNode> = {
  pending: (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  ),
  review: (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  approved: (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  escalated: (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  rejected: (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
};

const stateLabels: Record<ReviewState, string> = {
  pending: "Pending",
  review: "In Review",
  approved: "Approved",
  escalated: "Escalated",
  rejected: "Rejected",
};

const sizeStyles: Record<"sm" | "md" | "lg", React.CSSProperties> = {
  sm: {
    padding: "var(--spacing-1) var(--spacing-2)",
    fontSize: "var(--font-size-caption)",
    gap: "var(--spacing-1)",
    borderRadius: "var(--radius-sm)",
  },
  md: {
    padding: "var(--spacing-2) var(--spacing-3)",
    fontSize: "var(--font-size-body-sm)",
    gap: "var(--spacing-2)",
    borderRadius: "var(--radius-md)",
  },
  lg: {
    padding: "var(--spacing-3) var(--spacing-4)",
    fontSize: "var(--font-size-body)",
    gap: "var(--spacing-2)",
    borderRadius: "var(--radius-lg)",
  },
};

export function ReviewStateIndicator({
  state,
  label,
  showLabel = true,
  size = "md",
  loading = false,
  onClick,
  "aria-label": ariaLabel,
}: ReviewStateIndicatorProps) {
  const styles = stateStyles[state] ?? stateStyles.pending;
  const sizeStyle = sizeStyles[size];
  const displayLabel = label || stateLabels[state];

  const baseStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    fontWeight: 500,
    border: "1px solid",
    borderColor: styles.borderColor,
    background: styles.background,
    color: styles.color,
    cursor: onClick ? "pointer" : "default",
    transition: "all var(--transition-fast)",
    ...sizeStyle,
  };

  if (loading) {
    return (
      <span
        role="status"
        style={{
          ...baseStyle,
          opacity: 0.6,
          cursor: "wait",
          color: "transparent",
        }}
        aria-busy="true"
        aria-label={ariaLabel || `${displayLabel}, loading`}
      >
        <svg
          width={size === "sm" ? 12 : size === "md" ? 16 : 20}
          height={size === "sm" ? 12 : size === "md" ? 16 : 20}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{
            animation: "spin 1s linear infinite",
            color: styles.color,
          }}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
          <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
        </svg>
        {showLabel && <span>{displayLabel}</span>}
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </span>
    );
  }

  return (
    <span
      style={baseStyle}
      onClick={onClick}
      aria-label={ariaLabel || displayLabel}
      role={onClick ? "button" : "img"}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {stateIcons[state]}
      {showLabel && <span>{displayLabel}</span>}
    </span>
  );
}

export interface ReviewStateBadgeProps {
  state: ReviewState;
  count?: number;
  size?: "sm" | "md";
}

export function ReviewStateBadge({ state, count, size = "md" }: ReviewStateBadgeProps) {
  const styles = stateStyles[state] ?? stateStyles.pending;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: size === "sm" ? "20px" : "24px",
        height: size === "sm" ? "20px" : "24px",
        padding: "0 var(--spacing-2)",
        fontSize: size === "sm" ? "var(--font-size-caption)" : "var(--font-size-body-sm)",
        fontWeight: 600,
        borderRadius: "var(--radius-full)",
        background: styles.background,
        color: styles.color,
        border: "1px solid",
        borderColor: styles.borderColor,
      }}
      role="img"
      aria-label={`${stateLabels[state] ?? state}${count !== undefined ? `, ${count} items` : ""}`}
    >
      {count !== undefined && count > 0 && <span style={{ marginLeft: size === "sm" ? "2px" : "4px" }}>{count}</span>}
    </span>
  );
}
