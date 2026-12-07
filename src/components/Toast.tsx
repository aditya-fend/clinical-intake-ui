"use client";

import { useState, useEffect, useRef, useCallback, createContext, useContext, ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";
import gsap from "gsap";
import { motionEnabled } from "../lib/motion";

export type ToastType = "success" | "error" | "warning" | "info" | "default";

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  action?: { label: string; onClick: () => void };
  persistent?: boolean;
  duration?: number;
  "aria-live"?: "polite" | "assertive";
}

export interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const typeStyles: Record<ToastType, React.CSSProperties> = {
  success: {
    background: "var(--color-semantic-success-bg)",
    borderColor: "var(--color-semantic-success)",
    color: "var(--color-semantic-success)",
  },
  error: {
    background: "var(--color-semantic-error-bg)",
    borderColor: "var(--color-semantic-error)",
    color: "var(--color-semantic-error)",
  },
  warning: {
    background: "var(--color-semantic-warning-bg)",
    borderColor: "var(--color-semantic-warning)",
    color: "var(--color-semantic-warning)",
  },
  info: {
    background: "var(--color-semantic-info-bg)",
    borderColor: "var(--color-semantic-info)",
    color: "var(--color-semantic-info)",
  },
  default: {
    background: "var(--color-surface-secondary)",
    borderColor: "var(--color-border-primary)",
    color: "var(--color-text-primary)",
  },
};

const typeIcons: Record<ToastType, React.ReactNode> = {
  success: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  error: (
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
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  warning: (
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
  info: (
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
  default: (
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
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = crypto.randomUUID();
    const newToast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);
    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearToasts = useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearToasts }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && toasts.length > 0) {
        const lastToast = toasts[toasts.length - 1];
        if (!lastToast.persistent) {
          onRemove(lastToast.id);
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [toasts, onRemove]);

  if (toasts.length === 0) return null;

  const toastElements = toasts.map((toast) => {
    const styles = typeStyles[toast.type];
    const duration = toast.duration ?? (toast.type === "error" ? 8000 : 5000);

    return <ToastElement key={toast.id} toast={toast} styles={styles} duration={duration} onRemove={onRemove} />;
  });

  return createPortal(
    <div
      ref={containerRef}
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      aria-atomic="false"
      style={{
        position: "fixed",
        bottom: "var(--spacing-6)",
        right: "var(--spacing-6)",
        zIndex: "var(--z-toast)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--spacing-3)",
        maxWidth: "420px",
        pointerEvents: "none",
      }}
    >
      {toastElements}
    </div>,
    document.body,
  );
}

interface ToastElementProps {
  toast: Toast;
  styles: React.CSSProperties;
  duration: number;
  onRemove: (id: string) => void;
}

function ToastElement({ toast, styles, duration, onRemove }: ToastElementProps) {
  const [progress, setProgress] = useState(100);
  const [paused, setPaused] = useState(false);
  const toastRef = useRef<HTMLDivElement>(null);
  const dismissedRef = useRef(false);
  const remainingRef = useRef(duration);
  const startedAtRef = useRef(Date.now());

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    if (!motionEnabled() || !toastRef.current) {
      onRemove(toast.id);
      return;
    }
    gsap.to(toastRef.current, {
      xPercent: 100,
      autoAlpha: 0,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => onRemove(toast.id),
    });
  }, [onRemove, toast.id]);

  useEffect(() => {
    if (!motionEnabled() || !toastRef.current) return;
    gsap.fromTo(
      toastRef.current,
      { xPercent: 100, autoAlpha: 0 },
      { xPercent: 0, autoAlpha: 1, duration: 0.22, ease: "power2.out", clearProps: "transform" },
    );
  }, []);

  useEffect(() => {
    if (toast.persistent || duration <= 0 || paused) return;
    startedAtRef.current = Date.now();
    const interval = setInterval(() => {
      const remaining = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current));
      setProgress((remaining / duration) * 100);
      if (remaining <= 0) {
        clearInterval(interval);
        dismiss();
      }
    }, 50);
    return () => clearInterval(interval);
  }, [paused, toast.id, toast.persistent, duration, dismiss]);

  const pause = () => {
    if (toast.persistent) return;
    remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current));
    setPaused(true);
  };

  return (
    <div
      ref={toastRef}
      role={toast["aria-live"] === "assertive" || toast.type === "error" ? "alert" : "status"}
      aria-live={toast["aria-live"] || (toast.type === "error" ? "assertive" : "polite")}
      aria-atomic="true"
      style={{
        pointerEvents: "auto",
        display: "flex",
        gap: "var(--spacing-3)",
        padding: "var(--spacing-4)",
        borderRadius: "var(--radius-md)",
        border: "1px solid",
        borderColor: styles.borderColor,
        background: styles.background,
        color: styles.color,
        boxShadow: "var(--shadow-lg)",
      }}
      onMouseEnter={pause}
      onMouseLeave={() => !toast.persistent && setPaused(false)}
    >
      <div style={{ flexShrink: 0, marginTop: "2px" }}>{typeIcons[toast.type]}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h4 style={{ margin: "0 0 var(--spacing-1)", fontSize: "var(--font-size-body-sm)", fontWeight: 600 }}>
          {toast.title}
        </h4>
        {toast.message && (
          <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)", opacity: 0.9 }}>{toast.message}</p>
        )}
        {toast.action && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              toast.action!.onClick();
              dismiss();
            }}
            style={{ marginTop: "var(--spacing-2)" }}
          >
            {toast.action.label}
          </Button>
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={dismiss}
        aria-label={`Dismiss ${toast.title} notification`}
        style={{ flexShrink: 0, padding: "var(--spacing-1)", minWidth: "32px", opacity: 0.7 }}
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
      {!toast.persistent && duration > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            height: "3px",
            background: styles.borderColor,
            borderRadius: "0 0 var(--radius-md) var(--radius-md)",
            width: `${progress}%`,
            transition: "width 0.05s linear",
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export function toastHelpers() {
  return {
    success: (title: string, message?: string, options?: Partial<Toast>) => ({
      type: "success" as const,
      title,
      message,
      ...options,
    }),
    error: (title: string, message?: string, options?: Partial<Toast>) => ({
      type: "error" as const,
      title,
      message,
      ...options,
    }),
    warning: (title: string, message?: string, options?: Partial<Toast>) => ({
      type: "warning" as const,
      title,
      message,
      ...options,
    }),
    info: (title: string, message?: string, options?: Partial<Toast>) => ({
      type: "info" as const,
      title,
      message,
      ...options,
    }),
    default: (title: string, message?: string, options?: Partial<Toast>) => ({
      type: "default" as const,
      title,
      message,
      ...options,
    }),
  };
}
