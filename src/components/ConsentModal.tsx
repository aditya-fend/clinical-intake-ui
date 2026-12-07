"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";
import { FieldCheckbox } from "./FieldCheckbox";
import gsap from "gsap";
import { motionEnabled } from "../lib/motion";

export interface ConsentRecord {
  id: string;
  version: string;
  timestamp: string;
  userAgent: string;
  accepted: boolean;
  withdrawnAt?: string;
}

interface ConsentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (accepted: boolean, reason?: string) => void;
  title?: string;
  content: React.ReactNode;
  version: string;
  requireExplicitAction?: boolean;
  escalationTrigger?: () => void;
  loading?: boolean;
}

export function ConsentModal({
  isOpen,
  onClose,
  onSubmit,
  title = "Consent Required",
  content,
  version,
  requireExplicitAction = true,
  escalationTrigger,
  loading = false,
}: ConsentModalProps) {
  const [accepted, setAccepted] = useState(false);
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const [showWithdrawal, setShowWithdrawal] = useState(false);
  const [rendered, setRendered] = useState(isOpen);
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";
      modalRef.current?.focus();
    } else {
      document.body.style.overflow = "";
      previousActiveElement.current?.focus();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) setRendered(true);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && rendered) modalRef.current?.focus();
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!rendered) return;
    if (!isOpen) {
      if (!motionEnabled() || !panelRef.current) {
        setRendered(false);
        return;
      }
      const exit = gsap.timeline({ onComplete: () => setRendered(false) });
      exit.to(panelRef.current, { y: 8, scale: 0.98, opacity: 0, duration: 0.15, ease: "power1.in" }, 0);
      if (backdropRef.current) exit.to(backdropRef.current, { autoAlpha: 0, duration: 0.15 }, 0);
      return () => {
        exit.kill();
      };
    }
    if (!motionEnabled() || !panelRef.current) return;
    const enter = gsap.timeline();
    if (backdropRef.current) enter.fromTo(backdropRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18 }, 0);
    enter.fromTo(panelRef.current, { y: 10, scale: 0.98 }, { y: 0, scale: 1, duration: 0.22, ease: "power2.out" }, 0);
    return () => {
      enter.kill();
    };
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !requireExplicitAction) {
        onClose();
      }
      if (e.key === "Tab") {
        const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusableElements || focusableElements.length === 0) return;
        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, requireExplicitAction, onClose]);

  if (!rendered) return null;

  const modalContent = (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-title"
      aria-describedby="consent-content"
      tabIndex={-1}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-modal)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "var(--spacing-4)",
      }}
    >
      <div
        ref={backdropRef}
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--color-overlay-backdrop)",
          backdropFilter: "blur(2px)",
        }}
        onClick={requireExplicitAction ? undefined : onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "520px",
          maxHeight: "90vh",
          overflow: "auto",
          background: "var(--color-surface-primary)",
          border: "1px solid var(--color-border-primary)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-xl)",
          padding: "var(--spacing-6)",
        }}
      >
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "var(--spacing-3)",
            marginBottom: "var(--spacing-4)",
          }}
        >
          <div>
            <h2
              id="consent-title"
              style={{ fontSize: "var(--font-size-h3)", fontWeight: "var(--font-weight-h3)", margin: 0 }}
            >
              {title}
            </h2>
            <span
              style={{
                fontSize: "var(--font-size-caption)",
                color: "var(--color-text-tertiary)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Version {version}
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={loading} aria-label="Close dialog">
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
        </header>
        <div id="consent-content" style={{ marginBottom: "var(--spacing-6)" }}>
          {content}
        </div>
        <FieldCheckbox
          checked={accepted}
          onChange={setAccepted}
          disabled={loading}
          label="I have read and agree to the above terms"
          required={requireExplicitAction}
          error={requireExplicitAction && !accepted ? "You must accept to continue" : undefined}
        />
        {showWithdrawal && (
          <div
            style={{
              marginTop: "var(--spacing-4)",
              padding: "var(--spacing-4)",
              background: "var(--color-semantic-warning-bg)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--color-semantic-warning)",
            }}
          >
            <label
              style={{
                display: "block",
                fontSize: "var(--font-size-body-sm)",
                fontWeight: 500,
                marginBottom: "var(--spacing-2)",
              }}
            >
              Withdrawal reason (required)
            </label>
            <textarea
              value={withdrawalReason}
              onChange={(e) => setWithdrawalReason(e.target.value)}
              required
              style={{
                width: "100%",
                minHeight: "80px",
                padding: "var(--spacing-3)",
                fontSize: "var(--font-size-body)",
                fontFamily: "inherit",
                border: "1px solid var(--color-border-primary)",
                borderRadius: "var(--radius-md)",
                background: "var(--color-surface-primary)",
                color: "var(--color-text-primary)",
                resize: "vertical",
              }}
            />
          </div>
        )}
        <div
          style={{
            display: "flex",
            gap: "var(--spacing-3)",
            marginTop: "var(--spacing-6)",
            justifyContent: "flex-end",
            flexWrap: "wrap",
          }}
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
          {requireExplicitAction && (
            <Button variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
          )}
          <Button variant="ghost" onClick={() => onSubmit(false, "Declined by user")} disabled={loading}>
            Decline
          </Button>
          {showWithdrawal ? (
            <Button
              variant="destructive"
              onClick={() => onSubmit(false, withdrawalReason)}
              disabled={loading || !withdrawalReason.trim()}
            >
              Confirm Withdrawal
            </Button>
          ) : (
            <Button variant="destructive" onClick={() => setShowWithdrawal(true)} disabled={loading || !accepted}>
              Withdraw Consent
            </Button>
          )}
          <Button
            variant="primary"
            onClick={() => onSubmit(true, undefined)}
            disabled={loading || (requireExplicitAction && !accepted)}
          >
            Accept &amp; Continue
          </Button>
        </div>
        {escalationTrigger && (
          <Button
            variant="secondary"
            onClick={escalationTrigger}
            disabled={loading}
            style={{ marginTop: "var(--spacing-3)", width: "100%" }}
          >
            Request Human Review
          </Button>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export interface ConsentRecordDisplayProps {
  records: ConsentRecord[];
  onWithdraw?: (record: ConsentRecord) => void;
}

export function ConsentRecordDisplay({ records, onWithdraw }: ConsentRecordDisplayProps) {
  return (
    <section aria-labelledby="consent-history-heading" style={{ marginTop: "var(--spacing-8)" }}>
      <h3 id="consent-history-heading" style={{ fontSize: "var(--font-size-h4)", marginBottom: "var(--spacing-4)" }}>
        Consent History
      </h3>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--font-size-body-sm)" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid var(--color-border-primary)" }}>
            <th style={{ padding: "var(--spacing-3)", fontWeight: 600 }}>Version</th>
            <th style={{ padding: "var(--spacing-3)", fontWeight: 600 }}>Status</th>
            <th style={{ padding: "var(--spacing-3)", fontWeight: 600 }}>Timestamp</th>
            <th style={{ padding: "var(--spacing-3)", fontWeight: 600 }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id} style={{ borderBottom: "1px solid var(--color-border-primary)" }}>
              <td style={{ padding: "var(--spacing-3)", fontFamily: "monospace" }}>{record.version}</td>
              <td style={{ padding: "var(--spacing-3)" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "var(--spacing-1)",
                    padding: "var(--spacing-1) var(--spacing-2)",
                    borderRadius: "var(--radius-full)",
                    fontSize: "var(--font-size-caption)",
                    fontWeight: 500,
                    background: record.accepted ? "var(--color-semantic-success-bg)" : "var(--color-semantic-error-bg)",
                    color: record.accepted ? "var(--color-semantic-success)" : "var(--color-semantic-error)",
                  }}
                >
                  {record.accepted ? "Accepted" : record.withdrawnAt ? "Withdrawn" : "Pending"}
                </span>
              </td>
              <td style={{ padding: "var(--spacing-3)" }}>{new Date(record.timestamp).toLocaleString()}</td>
              <td style={{ padding: "var(--spacing-3)" }}>
                {record.accepted && !record.withdrawnAt && onWithdraw && (
                  <Button variant="destructive" size="sm" onClick={() => onWithdraw(record)}>
                    Withdraw
                  </Button>
                )}
                {record.withdrawnAt && (
                  <span style={{ fontSize: "var(--font-size-caption)", color: "var(--color-text-tertiary)" }}>
                    Withdrawn {new Date(record.withdrawnAt).toLocaleString()}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
