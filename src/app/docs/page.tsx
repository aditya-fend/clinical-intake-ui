"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { ReviewStateIndicator } from "@/components/ReviewStateIndicator";
import { components, type ComponentState } from "./data";

export default function DocsPage() {
  const [filter, setFilter] = useState<"all" | "done" | "partial" | "missing">("all");

  const getStateCounts = (comp: ComponentState) => {
    const done = comp.states.filter((s) => s.status === "done").length;
    const partial = comp.states.filter((s) => s.status === "partial").length;
    const missing = comp.states.filter((s) => s.status === "missing").length;
    return { done, partial, missing, total: comp.states.length };
  };

  const allStates = components.flatMap((c) => c.states);
  const totalDone = allStates.filter((s) => s.status === "done").length;
  const totalPartial = allStates.filter((s) => s.status === "partial").length;
  const totalMissing = allStates.filter((s) => s.status === "missing").length;

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "var(--spacing-8) var(--spacing-6)" }}>
      <header style={{ marginBottom: "var(--spacing-10)" }}>
        <h1 style={{ fontSize: "var(--font-size-h1)", margin: "0 0 var(--spacing-2)", overflowWrap: "break-word" }}>
          Component Library Documentation
        </h1>
        <p
          style={{
            color: "var(--color-text-secondary)",
            fontSize: "var(--font-size-body-lg)",
            margin: 0,
            maxWidth: "68ch",
          }}
        >
          Accessible Clinical Intake Component Library — WCAG 2.1 AA compliant
        </p>
      </header>

      <section style={{ marginBottom: "var(--spacing-10)" }}>
        <h2 style={{ fontSize: "var(--font-size-h2)", margin: "0 0 var(--spacing-4)" }}>Coverage Summary</h2>
        <div style={{ display: "flex", gap: "var(--spacing-4)", flexWrap: "wrap", marginBottom: "var(--spacing-4)" }}>
          <ReviewStateIndicator state="approved" label={`${totalDone} Done`} size="lg" />
          <ReviewStateIndicator state="review" label={`${totalPartial} Partial`} size="lg" />
          <ReviewStateIndicator state="rejected" label={`${totalMissing} Missing`} size="lg" />
          <ReviewStateIndicator state="pending" label={`${components.length} Components`} size="lg" />
        </div>
        <div style={{ display: "flex", gap: "var(--spacing-2)", flexWrap: "wrap" }}>
          {(["all", "done", "partial", "missing"] as const).map((f) => (
            <Button key={f} variant={filter === f ? "primary" : "ghost"} size="sm" onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Button>
          ))}
        </div>
      </section>

      {components.map((comp) => {
        const counts = getStateCounts(comp);
        const show =
          filter === "all" ||
          (filter === "done" && counts.done === counts.total) ||
          (filter === "partial" && counts.partial > 0) ||
          (filter === "missing" && counts.missing > 0);
        if (!show) return null;

        return (
          <section
            key={comp.name}
            style={{
              marginBottom: "var(--spacing-10)",
              border: "1px solid var(--color-border-primary)",
              borderRadius: "var(--radius-lg)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                background: "var(--color-surface-secondary)",
                padding: "var(--spacing-4) var(--spacing-6)",
                borderBottom: "1px solid var(--color-border-primary)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "var(--spacing-3)",
              }}
            >
              <h2 style={{ fontSize: "var(--font-size-h3)", margin: 0 }}>{comp.name}</h2>
              <div style={{ display: "flex", gap: "var(--spacing-2)", alignItems: "center" }}>
                <ReviewStateIndicator
                  state={counts.missing > 0 ? "rejected" : counts.partial > 0 ? "review" : "approved"}
                  label={`${counts.done}/${counts.total} states`}
                  size="sm"
                />
              </div>
            </div>

            <div style={{ padding: "var(--spacing-6)" }}>
              <h3 style={{ fontSize: "var(--font-size-h4)", margin: "0 0 var(--spacing-4)" }}>Component States</h3>
              <div
                tabIndex={0}
                role="region"
                aria-label={`${comp.name} component states`}
                style={{ overflowX: "auto" }}
              >
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--font-size-body-sm)" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--color-border-primary)" }}>
                      <th style={{ textAlign: "left", padding: "var(--spacing-3)", fontWeight: 600 }}>State</th>
                      <th style={{ textAlign: "left", padding: "var(--spacing-3)", fontWeight: 600 }}>Status</th>
                      <th style={{ textAlign: "left", padding: "var(--spacing-3)", fontWeight: 600 }}>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comp.states.map((state, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid var(--color-border-primary)" }}>
                        <td style={{ padding: "var(--spacing-3)" }}>{state.name}</td>
                        <td style={{ padding: "var(--spacing-3)" }}>
                          <ReviewStateIndicator
                            state={
                              state.status === "done" ? "approved" : state.status === "partial" ? "review" : "rejected"
                            }
                            size="sm"
                            label={state.status}
                          />
                        </td>
                        <td style={{ padding: "var(--spacing-3)", color: "var(--color-text-secondary)" }}>
                          {state.notes || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 style={{ fontSize: "var(--font-size-h4)", margin: "var(--spacing-8) 0 var(--spacing-4)" }}>
                Accessibility (WCAG 2.1 AA)
              </h3>
              <div
                tabIndex={0}
                role="region"
                aria-label={`${comp.name} accessibility criteria`}
                style={{ overflowX: "auto" }}
              >
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--font-size-body-sm)" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--color-border-primary)" }}>
                      <th style={{ textAlign: "left", padding: "var(--spacing-3)", fontWeight: 600 }}>Criterion</th>
                      <th style={{ textAlign: "left", padding: "var(--spacing-3)", fontWeight: 600 }}>Status</th>
                      <th style={{ textAlign: "left", padding: "var(--spacing-3)", fontWeight: 600 }}>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comp.a11y.map((a11y, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid var(--color-border-primary)" }}>
                        <td style={{ padding: "var(--spacing-3)" }}>{a11y.criterion}</td>
                        <td style={{ padding: "var(--spacing-3)" }}>
                          <ReviewStateIndicator
                            state={
                              a11y.status === "pass" ? "approved" : a11y.status === "fail" ? "rejected" : "pending"
                            }
                            size="sm"
                            label={a11y.status}
                          />
                        </td>
                        <td style={{ padding: "var(--spacing-3)", color: "var(--color-text-secondary)" }}>
                          {a11y.notes || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 style={{ fontSize: "var(--font-size-h4)", margin: "var(--spacing-8) 0 var(--spacing-4)" }}>
                Design Tradeoffs
              </h3>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: "var(--spacing-6)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--spacing-2)",
                }}
              >
                {comp.tradeoffs.map((t, i) => (
                  <li
                    key={i}
                    style={{
                      fontSize: "var(--font-size-body-sm)",
                      color: "var(--color-text-secondary)",
                      lineHeight: 1.6,
                      maxWidth: "72ch",
                    }}
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      <section
        style={{
          marginTop: "var(--spacing-12)",
          padding: "var(--spacing-8)",
          background: "var(--color-surface-secondary)",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--color-border-primary)",
        }}
      >
        <h2 style={{ fontSize: "var(--font-size-h2)", margin: "0 0 var(--spacing-4)" }}>
          Global Architectural Decisions
        </h2>
        <dl
          style={{
            margin: 0,
            display: "grid",
            gridTemplateColumns: "minmax(0, auto) minmax(0, 1fr)",
            gap: "var(--spacing-4) var(--spacing-6)",
            fontSize: "var(--font-size-body-sm)",
          }}
        >
          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Framework</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            Next.js 15.3 (App Router) + React 19
          </dd>

          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Styling</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            CSS Custom Properties (design tokens) — no Tailwind, no CSS-in-JS
          </dd>

          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Validation</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            Zod schemas on every component — runtime prop validation
          </dd>

          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Theming</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            ThemeProvider with localStorage + system preference detection
          </dd>

          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Modals/Toasts</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            ReactDOM.createPortal to document.body — avoids stacking context issues
          </dd>

          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Focus Management</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            Manual focus trap in ConsentModal (no external dep); focus restoration on close
          </dd>

          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Data Handling</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            Synthetic data only — no real PHI/PII in any component or story
          </dd>

          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Testing</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            Vitest (unit), Playwright (E2E), axe-core (a11y CI on all stories)
          </dd>

          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Storybook</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            8.6 with a11y addon, all states: default/error/disabled/loading/dense/320px/keyboard
          </dd>

          <dt style={{ fontWeight: 600, color: "var(--color-text-secondary)" }}>Deployment</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", overflowWrap: "anywhere", maxWidth: "72ch" }}>
            Vercel (Next.js app + static Storybook build)
          </dd>
        </dl>
      </section>

      <footer
        style={{
          marginTop: "var(--spacing-12)",
          paddingTop: "var(--spacing-8)",
          borderTop: "1px solid var(--color-border-primary)",
          color: "var(--color-text-tertiary)",
          fontSize: "var(--font-size-caption)",
          textAlign: "center",
        }}
      >
        <p>Generated from component source — not manually maintained.</p>
        <p>Last updated: {new Date().toISOString().split("T")[0]}</p>
      </footer>
    </div>
  );
}
