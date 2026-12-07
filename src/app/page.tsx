import Link from "next/link";

export default function Home() {
  return (
    <main id="main-content" style={{ padding: "var(--spacing-8)", maxWidth: "800px", margin: "0 auto" }}>
      <header style={{ marginBottom: "var(--spacing-12)" }}>
        <h1 style={{ fontSize: "var(--font-size-h1)", lineHeight: "var(--line-height-h1)", fontWeight: "var(--font-weight-h1)", marginBottom: "var(--spacing-4)" }}>
          Clinical Intake UI
        </h1>
        <p style={{ fontSize: "var(--font-size-body-lg)", color: "var(--color-text-secondary)", lineHeight: "var(--line-height-body-lg)" }}>
          WCAG 2.1 AA compliant component library for governed clinical intake workflows.
        </p>
      </header>

      <nav style={{ display: "flex", gap: "var(--spacing-4)", flexWrap: "wrap" }}>
        <Link
          href="/docs"
          style={{
            display: "inline-block",
            padding: "var(--spacing-3) var(--spacing-6)",
            background: "var(--color-brand-primary)",
            color: "var(--color-text-inverse)",
            borderRadius: "var(--radius-md)",
            textDecoration: "none",
            fontWeight: 500,
          }}
        >
          Documentation
        </Link>
      </nav>

      <section style={{ marginTop: "var(--spacing-16)" }}>
        <h2 style={{ fontSize: "var(--font-size-h2)", marginBottom: "var(--spacing-6)" }}>Components</h2>
        <ul style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "var(--spacing-4)", listStyle: "none", padding: 0 }}>
          {[
            "Button",
            "FieldInput",
            "FieldSelect",
            "FieldCheckbox",
            "ConsentModal",
            "EscalationBanner",
            "ReviewStateIndicator",
            "AuditLogViewer",
            "IntakeForm",
            "DataTable",
            "Toast",
          ].map((name) => (
            <li key={name}>
              <Link
                href={`/docs?component=${name.toLowerCase()}`}
                style={{
                  display: "block",
                  padding: "var(--spacing-4)",
                  background: "var(--color-surface-primary)",
                  border: "1px solid var(--color-border-primary)",
                  borderRadius: "var(--radius-md)",
                  textDecoration: "none",
                  color: "var(--color-text-primary)",
                  fontWeight: 500,
                  transition: "border-color var(--transition-fast), box-shadow var(--transition-fast)",
                }}
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}