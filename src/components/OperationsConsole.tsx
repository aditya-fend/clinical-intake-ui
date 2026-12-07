"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { FieldSelect } from "./FieldSelect";
import { ConsentModal } from "./ConsentModal";
import { EscalationBanner, type EscalationPriority } from "./EscalationBanner";
import { ReviewStateIndicator, type ReviewState } from "./ReviewStateIndicator";
import { AuditLogViewer, type AuditLogEntry } from "./AuditLogViewer";
import { IntakeForm, type FormStep } from "./IntakeForm";
import { DataTable, type Column } from "./DataTable";
import { useToast, toastHelpers } from "./Toast";
import gsap from "gsap";
import { withMotion } from "../lib/motion";

export interface IntakeReceipt {
  referenceId: string;
}

export type SubmitIntake = (data: Record<string, unknown>) => Promise<IntakeReceipt>;

interface QueueRow {
  id: string;
  patient: string;
  mrn: string;
  department: string;
  priority: "routine" | "urgent" | "emergent";
  status: "pending" | "review" | "approved" | "escalated";
  waitedMinutes: number;
}

const initialQueue: QueueRow[] = [
  {
    id: "intake_1041",
    patient: "A. Whitfield",
    mrn: "MRN-48213",
    department: "Cardiology",
    priority: "urgent",
    status: "review",
    waitedMinutes: 12,
  },
  {
    id: "intake_1042",
    patient: "M. Okafor",
    mrn: "MRN-51770",
    department: "Neurology",
    priority: "emergent",
    status: "escalated",
    waitedMinutes: 8,
  },
  {
    id: "intake_1043",
    patient: "J. Lindqvist",
    mrn: "MRN-33904",
    department: "Orthopedics",
    priority: "routine",
    status: "pending",
    waitedMinutes: 24,
  },
  {
    id: "intake_1044",
    patient: "R. Nakamura",
    mrn: "MRN-62115",
    department: "Cardiology",
    priority: "routine",
    status: "approved",
    waitedMinutes: 41,
  },
  {
    id: "intake_1045",
    patient: "S. Haddad",
    mrn: "MRN-19027",
    department: "Neurology",
    priority: "urgent",
    status: "pending",
    waitedMinutes: 17,
  },
  {
    id: "intake_1046",
    patient: "K. Dlamini",
    mrn: "MRN-77542",
    department: "Orthopedics",
    priority: "routine",
    status: "review",
    waitedMinutes: 33,
  },
];

const intakeSteps: FormStep[] = [
  {
    id: "patient",
    title: "Patient Information",
    fields: [
      { name: "firstName", label: "First Name", type: "text", required: true },
      { name: "lastName", label: "Last Name", type: "text", required: true },
      { name: "dob", label: "Date of Birth", type: "date", required: true },
      { name: "mrn", label: "Medical Record Number", type: "text", required: true },
    ],
  },
  {
    id: "clinical",
    title: "Clinical Details",
    fields: [
      {
        name: "chiefComplaint",
        label: "Chief Complaint",
        type: "textarea",
        required: true,
        hint: "Primary reason for visit",
      },
      {
        name: "priority",
        label: "Priority",
        type: "select",
        required: true,
        options: [
          { value: "routine", label: "Routine" },
          { value: "urgent", label: "Urgent" },
          { value: "emergent", label: "Emergent" },
        ],
      },
      {
        name: "department",
        label: "Department",
        type: "select",
        required: true,
        options: [
          { value: "cardiology", label: "Cardiology" },
          { value: "neurology", label: "Neurology" },
          { value: "orthopedics", label: "Orthopedics" },
        ],
      },
    ],
  },
];

const consentContent = (
  <p>
    By proceeding, you confirm this patient has provided informed consent for clinical intake and data processing per
    institutional policy and HIPAA regulations. This demo handles synthetic data only.
  </p>
);

/** Real route handler round-trip; throws the server message so IntakeForm can render it. */
async function submitIntakeViaApi(data: Record<string, unknown>): Promise<IntakeReceipt> {
  const response = await fetch("/api/intake", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const payload = (await response.json().catch(() => null)) as {
    referenceId?: string;
    error?: string;
    issues?: { path: string; message: string }[];
  } | null;
  if (!response.ok) {
    const detail = payload?.issues?.map((issue) => issue.message).join("; ") || payload?.error || "Unknown error";
    throw new Error(`Server rejected intake (${response.status}): ${detail}`);
  }
  if (!payload?.referenceId) {
    throw new Error("Server response did not include a reference ID");
  }
  return { referenceId: payload.referenceId };
}

const statusLabels: Record<QueueRow["status"], string> = {
  pending: "Pending",
  review: "In review",
  approved: "Ready",
  escalated: "Escalated",
};

const priorityState: Record<QueueRow["priority"], ReviewState> = {
  routine: "pending",
  urgent: "review",
  emergent: "escalated",
};

const priorityLabels: Record<QueueRow["priority"], string> = {
  routine: "Routine",
  urgent: "Urgent",
  emergent: "Emergent",
};

const queueColumns: Column<QueueRow>[] = [
  {
    key: "patient",
    label: "Patient",
    sortable: true,
    width: "180px",
    render: (_value, row) => (
      <>
        <strong>{row.patient}</strong>
        <br />
        <span style={{ fontSize: "var(--font-size-caption)", color: "var(--color-text-tertiary)" }}>{row.mrn}</span>
      </>
    ),
  },
  {
    key: "priority",
    label: "Priority",
    sortable: true,
    width: "120px",
    render: (_value, row) => (
      <ReviewStateIndicator state={priorityState[row.priority]} label={priorityLabels[row.priority]} size="sm" />
    ),
  },
  { key: "department", label: "Department", sortable: true, width: "140px" },
  {
    key: "status",
    label: "Status",
    sortable: true,
    width: "130px",
    render: (_value, row) => <ReviewStateIndicator state={row.status} label={statusLabels[row.status]} size="sm" />,
  },
  {
    key: "waitedMinutes",
    label: "Waiting",
    sortable: true,
    width: "100px",
    align: "right",
    render: (_value, row) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{row.waitedMinutes} min</span>,
  },
];

interface OperationsConsoleProps {
  /** Override the API round-trip for Storybook. */
  submitIntake?: SubmitIntake;
}

export function OperationsConsole({ submitIntake = submitIntakeViaApi }: OperationsConsoleProps) {
  const { addToast } = useToast();
  const helpers = toastHelpers();
  const [queue, setQueue] = useState<QueueRow[]>(initialQueue);
  const [auditEntries, setAuditEntries] = useState<AuditLogEntry[]>([
    {
      id: "1",
      timestamp: "2026-12-07T08:00:00Z",
      actor: { id: "nurse_01", name: "RN Maria Santos", role: "Triage Nurse" },
      action: "created",
      resource: "IntakeRecord",
      resourceId: "intake_1041",
      details: { source: "walk-in" },
      ipAddress: "10.0.1.23",
      userAgent: "ClinicalWorkstation/2.1",
    },
    {
      id: "2",
      timestamp: "2026-12-07T08:15:00Z",
      actor: { id: "dr_001", name: "Dr. James Wilson", role: "Attending" },
      action: "review",
      resource: "IntakeRecord",
      resourceId: "intake_1041",
      details: { decision: "accept" },
      ipAddress: "10.0.1.45",
      userAgent: "ClinicalWorkstation/2.1",
    },
    {
      id: "3",
      timestamp: "2026-12-07T08:30:00Z",
      actor: { id: "sys_001", name: "System", role: "Automation" },
      action: "escalated",
      resource: "ConsentRecord",
      resourceId: "consent_0912",
      details: { reason: "minor_patient" },
      ipAddress: "internal",
      userAgent: "IntakeBot/1.0",
    },
  ]);
  const [banners, setBanners] = useState<
    { id: string; priority: EscalationPriority; message: string; onDismiss: () => void; onEscalate: () => void }[]
  >([
    {
      id: "volume",
      priority: "medium",
      message: "High volume expected today — 15 intakes pending",
      onDismiss: () => setBanners((current) => current.filter((banner) => banner.id !== "volume")),
      onEscalate: () => escalate("Queue capacity", "Requested additional triage staff"),
    },
    {
      id: "consent",
      priority: "high",
      message: "Consent record consent_0912 requires human review (minor patient)",
      onDismiss: () => setBanners((current) => current.filter((banner) => banner.id !== "consent")),
      onEscalate: () => escalate("consent_0912", "Compliance review requested"),
    },
  ]);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [showConsent, setShowConsent] = useState(false);
  const [showIntake, setShowIntake] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastInsertedId, setLastInsertedId] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(
    () =>
      withMotion(() => {
        const items = mainRef.current?.querySelectorAll<HTMLElement>("[data-entrance]");
        if (!items?.length) return;
        gsap.fromTo(
          items,
          { y: 10 },
          { y: 0, duration: 0.3, ease: "power2.out", stagger: 0.06, clearProps: "transform" },
        );
      }),
    [],
  );

  function appendAudit(action: string, resourceId: string, details: Record<string, unknown>) {
    setAuditEntries((entries) => [
      {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        actor: { id: "nurse_01", name: "RN Maria Santos", role: "Triage Nurse" },
        action,
        resource: "IntakeRecord",
        resourceId,
        details,
        ipAddress: "10.0.1.23",
        userAgent: "ClinicalWorkstation/2.1",
      },
      ...entries,
    ]);
  }

  function escalate(resourceId: string, message: string) {
    appendAudit("escalated", resourceId, { reason: message });
    addToast(helpers.warning("Escalated", message));
  }

  function handleBulkAction(action: string) {
    addToast(helpers.info("Bulk Action", `${action} applied to ${selectedRows.size} records`));
    setSelectedRows(new Set());
  }

  async function handleIntakeSubmit(data: Record<string, unknown>): Promise<void> {
    setSubmitting(true);
    try {
      const receipt = await submitIntake(data);
      const patient = `${String(data.firstName ?? "")} ${String(data.lastName ?? "")}`.trim() || "New patient";
      setQueue((rows) => [
        {
          id: receipt.referenceId,
          patient,
          mrn: String(data.mrn ?? "MRN-00000"),
          department: String(data.department ?? "cardiology").replace(/^\w/, (c) => c.toUpperCase()),
          priority: (data.priority as QueueRow["priority"]) ?? "routine",
          status: "pending",
          waitedMinutes: 0,
        },
        ...rows,
      ]);
      setLastInsertedId(receipt.referenceId);
      appendAudit("created", receipt.referenceId, { source: "console", consentGiven: data.consentGiven === true });
      addToast(helpers.success("Intake accepted", `${patient} registered as ${receipt.referenceId}`));
      setShowIntake(false);
    } finally {
      setSubmitting(false);
    }
  }

  const pendingCount = queue.filter((row) => row.status === "pending").length;
  const reviewCount = queue.filter((row) => row.status === "review").length;
  const escalatedCount = queue.filter((row) => row.status === "escalated").length;

  return (
    <main
      ref={mainRef}
      id="main-content"
      style={{
        maxWidth: "1400px",
        margin: "0 auto",
        padding: "var(--spacing-6)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--spacing-6)",
      }}
    >
      <header
        data-entrance
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "var(--spacing-4)",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 style={{ fontSize: "var(--font-size-h1)", margin: 0 }}>Operations Console</h1>
          <p style={{ margin: "var(--spacing-1) 0 0", color: "var(--color-text-secondary)" }}>
            Clinical Intake Workflow — Live Queue · synthetic data
          </p>
        </div>
        <div style={{ display: "flex", gap: "var(--spacing-3)", flexWrap: "wrap" }}>
          <a
            href="/docs"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "var(--spacing-2) var(--spacing-4)",
              border: "1px solid var(--color-border-primary)",
              borderRadius: "var(--radius-md)",
              color: "var(--color-text-primary)",
              fontWeight: 500,
              textDecoration: "none",
            }}
          >
            Documentation
          </a>
          <a
            href="https://clinical-intake-storybook.vercel.app"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "var(--spacing-2) var(--spacing-4)",
              border: "1px solid var(--color-border-primary)",
              borderRadius: "var(--radius-md)",
              color: "var(--color-text-primary)",
              fontWeight: 500,
              textDecoration: "none",
            }}
          >
            Storybook
          </a>
          <Button variant="secondary" onClick={() => addToast(helpers.info("Refresh", "Queue refreshed from server"))}>
            Refresh
          </Button>
          <Button variant="primary" onClick={() => setShowIntake(true)}>
            New Intake
          </Button>
        </div>
      </header>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
        {banners.map((banner) => (
          <EscalationBanner key={banner.id} {...banner} dismissible />
        ))}
      </div>

      {showIntake && (
        <section
          aria-labelledby="new-intake-heading"
          style={{
            background: "var(--color-surface-primary)",
            border: "1px solid var(--color-border-primary)",
            borderRadius: "var(--radius-lg)",
            padding: "var(--spacing-6)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "var(--spacing-3)",
              marginBottom: "var(--spacing-6)",
            }}
          >
            <h2 id="new-intake-heading" style={{ fontSize: "var(--font-size-h3)", margin: 0 }}>
              New patient intake
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setShowIntake(false)} disabled={submitting}>
              Close
            </Button>
          </div>
          <IntakeForm
            steps={intakeSteps}
            onSubmit={handleIntakeSubmit}
            consentConfig={{ version: "2.1", content: consentContent, required: true }}
            loading={submitting}
          />
        </section>
      )}

      <div
        data-entrance
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
          gap: "var(--spacing-6)",
        }}
      >
        <section
          aria-labelledby="queue-heading"
          style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)", minWidth: 0 }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "var(--spacing-3)",
            }}
          >
            <h2 id="queue-heading" style={{ fontSize: "var(--font-size-h3)", margin: 0 }}>
              Intake Queue
            </h2>
            <div style={{ display: "flex", gap: "var(--spacing-2)", flexWrap: "wrap" }}>
              <ReviewStateIndicator state="pending" label={`${pendingCount} Pending`} size="sm" />
              <ReviewStateIndicator state="review" label={`${reviewCount} In Review`} size="sm" />
              <ReviewStateIndicator state="escalated" label={`${escalatedCount} Escalated`} size="sm" />
            </div>
          </div>
          <DataTable
            data={queue}
            columns={queueColumns}
            keyExtractor={(row) => row.id}
            selectionMode="multiple"
            selectedKeys={selectedRows}
            onSelectionChange={setSelectedRows}
            onRowClick={(row) => addToast(helpers.info("Row Clicked", `Opening ${row.id}`))}
            pageSize={5}
            highlightKey={lastInsertedId}
            striped
            emptyMessage="No intakes in the queue"
          />
          {selectedRows.size > 0 && (
            <div
              style={{
                display: "flex",
                gap: "var(--spacing-2)",
                padding: "var(--spacing-3)",
                background: "var(--color-brand-primary-light)",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--color-brand-primary)",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  fontSize: "var(--font-size-body-sm)",
                  color: "var(--color-brand-primary-hover)",
                  fontWeight: 600,
                }}
              >
                {selectedRows.size} selected
              </span>
              <Button variant="ghost" size="sm" onClick={() => handleBulkAction("Assign")}>
                Assign
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleBulkAction("Escalate")}>
                Escalate
              </Button>
              <Button variant="destructive" size="sm" onClick={() => handleBulkAction("Reject")}>
                Reject
              </Button>
            </div>
          )}
        </section>

        <aside style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)", minWidth: 0 }}>
          <div
            style={{
              background: "var(--color-surface-primary)",
              border: "1px solid var(--color-border-primary)",
              borderRadius: "var(--radius-lg)",
              padding: "var(--spacing-4)",
            }}
          >
            <h3 style={{ margin: "0 0 var(--spacing-4)", fontSize: "var(--font-size-h4)" }}>Quick Actions</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2)" }}>
              <Button variant="primary" fullWidth onClick={() => setShowIntake(true)}>
                New Patient Intake
              </Button>
              <Button variant="secondary" fullWidth onClick={() => setShowConsent(true)}>
                Review Consent Policy
              </Button>
              <Button
                variant="secondary"
                fullWidth
                onClick={() => addToast(helpers.info("Export", "Queue exported to CSV (synthetic data)"))}
              >
                Export Queue
              </Button>
            </div>
          </div>

          <div
            style={{
              background: "var(--color-surface-primary)",
              border: "1px solid var(--color-border-primary)",
              borderRadius: "var(--radius-lg)",
              padding: "var(--spacing-4)",
            }}
          >
            <h3 style={{ margin: "0 0 var(--spacing-4)", fontSize: "var(--font-size-h4)" }}>Filters</h3>
            <FieldSelect
              label="Department"
              placeholder="All departments"
              options={[
                { value: "", label: "All" },
                { value: "cardiology", label: "Cardiology" },
                { value: "neurology", label: "Neurology" },
                { value: "orthopedics", label: "Orthopedics" },
              ]}
              style={{ marginBottom: "var(--spacing-3)" }}
            />
            <FieldSelect
              label="Priority"
              placeholder="All priorities"
              options={[
                { value: "", label: "All" },
                { value: "routine", label: "Routine" },
                { value: "urgent", label: "Urgent" },
                { value: "emergent", label: "Emergent" },
              ]}
              style={{ marginBottom: "var(--spacing-3)" }}
            />
            <FieldSelect
              label="Status"
              placeholder="All statuses"
              options={[
                { value: "", label: "All" },
                { value: "pending", label: "Pending" },
                { value: "review", label: "In Review" },
                { value: "approved", label: "Ready" },
                { value: "escalated", label: "Escalated" },
              ]}
            />
          </div>

          <AuditLogViewer entries={auditEntries} pageSize={4} />
        </aside>
      </div>

      <ConsentModal
        isOpen={showConsent}
        onClose={() => setShowConsent(false)}
        onSubmit={(accepted, reason) => {
          appendAudit(accepted ? "consent_given" : "consent_declined", "consent_policy_2.1", { accepted, reason });
          addToast(
            accepted
              ? helpers.success("Consent Given", "Consent recorded for policy v2.1")
              : helpers.warning("Consent Declined", reason ?? "No reason supplied"),
          );
          setShowConsent(false);
        }}
        title="Consent & Disclosure"
        content={consentContent}
        version="2.1"
        requireExplicitAction
        escalationTrigger={() => escalate("consent_policy_2.1", "Human review requested for consent policy")}
      />
    </main>
  );
}
