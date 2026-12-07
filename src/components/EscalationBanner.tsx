"use client";

import { Button } from "./Button";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { withMotion } from "../lib/motion";

export type EscalationPriority = "low" | "medium" | "high" | "critical";

export interface EscalationBannerProps {
  message: string;
  priority: EscalationPriority;
  onDismiss?: () => void;
  onEscalate?: () => void;
  escalationLabel?: string;
  dismissible?: boolean;
  "aria-live"?: "polite" | "assertive";
  role?: "status" | "alert";
}

const priorityStyles: Record<EscalationPriority, React.CSSProperties> = {
  low: {
    background: "var(--color-semantic-info-bg)",
    borderColor: "var(--color-semantic-info)",
    color: "var(--color-semantic-info)",
  },
  medium: {
    background: "var(--color-semantic-warning-bg)",
    borderColor: "var(--color-semantic-warning)",
    color: "var(--color-semantic-warning)",
  },
  high: {
    background: "var(--color-semantic-error-bg)",
    borderColor: "var(--color-semantic-error)",
    color: "var(--color-semantic-error)",
  },
  critical: {
    background: "var(--color-semantic-error-bg)",
    borderColor: "var(--color-semantic-error)",
    color: "var(--color-semantic-error)",
  },
};

const priorityIcons: Record<EscalationPriority, React.ReactNode> = {
  low: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  ),
  medium: (
    <svg
      width="20"
      height="20"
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
  high: (
    <svg
      width="20"
      height="20"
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
  ),
  critical: (
    <svg
      width="20"
      height="20"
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
};

const priorityLabels: Record<EscalationPriority, string> = {
  low: "Info",
  medium: "Warning",
  high: "High Priority",
  critical: "Critical",
};

export function EscalationBanner({
  message,
  priority,
  onDismiss,
  onEscalate,
  escalationLabel = "Request Review",
  dismissible = true,
  "aria-live": ariaLive = priority === "critical" || priority === "high" ? "assertive" : "polite",
  role = priority === "critical" || priority === "high" ? "alert" : "status",
}: EscalationBannerProps) {
  const styles = priorityStyles[priority];

  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      withMotion(() => {
        const el = bannerRef.current;
        if (!el) return;
        const tl = gsap.timeline();
        tl.fromTo(el, { y: -6 }, { y: 0, duration: 0.22, ease: "power2.out" });
        if (priority === "high" || priority === "critical") {
          tl.to(el, { x: -3, duration: 0.07, ease: "power1.inOut" })
            .to(el, { x: 3, duration: 0.1, ease: "power1.inOut" })
            .to(el, { x: 0, duration: 0.07, ease: "power1.inOut" });
        }
      }),
    [priority],
  );

  return (
    <div
      ref={bannerRef}
      role={role}
      aria-live={ariaLive}
      aria-atomic="true"
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "var(--spacing-3)",
        padding: "var(--spacing-4)",
        background: styles.background,
        border: "1px solid",
        borderColor: styles.borderColor,
        borderRadius: "var(--radius-md)",
        color: styles.color,
        position: "relative",
      }}
    >
      <div data-testid="priority-icon" style={{ flexShrink: 0, marginTop: "2px" }}>
        {priorityIcons[priority]}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{ display: "flex", alignItems: "center", gap: "var(--spacing-2)", marginBottom: "var(--spacing-1)" }}
        >
          <span
            style={{
              fontSize: "var(--font-size-caption)",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              padding: "var(--spacing-1) var(--spacing-2)",
              background: styles.borderColor,
              color:
                priority === "low" || priority === "medium" ? "var(--color-text-inverse)" : "var(--color-text-inverse)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            {priorityLabels[priority]}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: "var(--font-size-body)", lineHeight: "var(--line-height-body)" }}>{message}</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2)", flexShrink: 0 }}>
        {onEscalate && (
          <Button
            variant={priority === "critical" || priority === "high" ? "destructive" : "secondary"}
            size="sm"
            onClick={onEscalate}
            aria-label={`${escalationLabel} for ${priorityLabels[priority].toLowerCase()} escalation`}
          >
            {escalationLabel}
          </Button>
        )}
        {dismissible && onDismiss && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismiss}
            aria-label={`Dismiss ${priorityLabels[priority].toLowerCase()} notification`}
            style={{ padding: "var(--spacing-1)", minWidth: "32px" }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </Button>
        )}
      </div>
    </div>
  );
}

export interface EscalationBannerListProps {
  banners: Array<EscalationBannerProps & { id: string }>;
}

export function EscalationBannerList({ banners }: EscalationBannerListProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--spacing-3)",
      }}
      aria-label="Escalation notifications"
    >
      {banners.map((banner) => (
        <EscalationBanner key={banner.id} {...banner} />
      ))}
    </div>
  );
}
