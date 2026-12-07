"use client";

import { z } from "zod";

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- referenced through z.infer
const SkeletonSchema = z.object({
  variant: z.enum(["text", "circular", "rectangular", "table-row", "card"]).optional(),
  width: z.union([z.string(), z.number()]).optional(),
  height: z.union([z.string(), z.number()]).optional(),
  lines: z.number().int().positive().optional(),
  className: z.string().optional(),
  "aria-label": z.string().optional(),
});

type SkeletonProps = z.infer<typeof SkeletonSchema>;

const variantStyles: Record<"text" | "circular" | "rectangular" | "table-row" | "card", React.CSSProperties> = {
  text: {
    borderRadius: "var(--radius-sm)",
    height: "1rem",
  },
  circular: {
    borderRadius: "var(--radius-full)",
  },
  rectangular: {
    borderRadius: "var(--radius-md)",
  },
  "table-row": {
    borderRadius: "var(--radius-sm)",
    height: "1rem",
  },
  card: {
    borderRadius: "var(--radius-lg)",
  },
};

export function Skeleton({
  variant = "rectangular",
  width = "100%",
  height,
  lines = 1,
  className,
  "aria-label": ariaLabel = "Loading",
}: SkeletonProps) {
  const baseStyle: React.CSSProperties = {
    background:
      "linear-gradient(90deg, var(--color-surface-secondary) 25%, var(--color-surface-hover) 50%, var(--color-surface-secondary) 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 1.5s infinite",
    width: typeof width === "number" ? `${width}px` : width,
    height: height ? (typeof height === "number" ? `${height}px` : height) : undefined,
    ...variantStyles[variant],
  };

  if (variant === "text" && lines > 1) {
    return (
      <div
        className={className}
        role="status"
        aria-label={ariaLabel}
        aria-busy="true"
        style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2)" }}
      >
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            style={{
              ...baseStyle,
              width: i === lines - 1 ? "60%" : "100%",
            }}
          >
            <style>{`
              @keyframes shimmer {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
              }
            `}</style>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={className} role="status" aria-label={ariaLabel} aria-busy="true" style={baseStyle}>
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

export function SkeletonTableRow({ columns = 5, dense = false }: { columns?: number; dense?: boolean }) {
  return (
    <tbody>
      {Array.from({ length: 3 }, (_, row) => (
        <tr key={row} style={{ borderBottom: "1px solid var(--color-border-primary)" }}>
          {Array.from({ length: columns }, (_, col) => (
            <td key={col} style={{ padding: dense ? "var(--spacing-2) var(--spacing-3)" : "var(--spacing-3)" }}>
              <Skeleton variant="text" width="80%" height={dense ? "12px" : "16px"} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export function SkeletonCard({ lines = 4, image = true }: { lines?: number; image?: boolean }) {
  return (
    <div
      style={{
        border: "1px solid var(--color-border-primary)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        background: "var(--color-surface-primary)",
      }}
    >
      {image && <Skeleton variant="rectangular" width="100%" height="160px" />}
      <div style={{ padding: "var(--spacing-4)" }}>
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="text" lines={lines} />
      </div>
    </div>
  );
}

export function SkeletonForm({ fields = 5 }: { fields?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2)" }}>
          <Skeleton variant="text" width="30%" />
          <Skeleton variant="rectangular" height="44px" />
        </div>
      ))}
    </div>
  );
}
