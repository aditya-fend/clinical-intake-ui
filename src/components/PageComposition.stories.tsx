import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { useState } from "react";
import { Button } from "./Button";
import { FieldInput } from "./FieldInput";
import { FieldSelect } from "./FieldSelect";
import { FieldCheckbox } from "./FieldCheckbox";
import { ConsentModal } from "./ConsentModal";
import { EscalationBanner } from "./EscalationBanner";
import { ReviewStateIndicator, ReviewStateBadge } from "./ReviewStateIndicator";

import { AuditLogViewer, type AuditLogEntry } from "./AuditLogViewer";
import { IntakeForm, type FormStep } from "./IntakeForm";
import { DataTable } from "./DataTable";
import { ToastProvider, useToast, toastHelpers } from "./Toast";
import { Skeleton, SkeletonTableRow, SkeletonCard } from "./Skeleton";
import { EmptyState } from "./EmptyState";

const meta: Meta = {
  title: "Page Composition/Intake Operations Console",
  parameters: { layout: "fullscreen", docs: { description: { component: "Realistic enterprise intake workflow assembling all components with page-level context." } } },
  decorators: [
    (Story) => (
      <ToastProvider>
        <div style={{ padding: "var(--spacing-6)", minHeight: "100vh", background: "var(--color-background-secondary)" }}>
          <Story />
        </div>
      </ToastProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj;

const mockSteps: FormStep[] = [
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
      { name: "chiefComplaint", label: "Chief Complaint", type: "textarea", required: true, hint: "Primary reason for visit" },
      { name: "priority", label: "Priority", type: "select", required: true, options: [{ value: "routine", label: "Routine" }, { value: "urgent", label: "Urgent" }, { value: "emergent", label: "Emergent" }] },
      { name: "department", label: "Department", type: "select", required: true, options: [{ value: "cardiology", label: "Cardiology" }, { value: "neurology", label: "Neurology" }, { value: "orthopedics", label: "Orthopedics" }] },
    ],
  },
];

const consentConfig = {
  version: "2.1",
  content: <p>By submitting, you confirm the patient has provided informed consent for treatment and data processing per HIPAA guidelines.</p>,
  required: true,
};

const mockAuditEntries: AuditLogEntry[] = [
  { id: "1", timestamp: "2024-12-05T08:00:00Z", actor: { id: "nurse_01", name: "RN Maria Santos", role: "Triage Nurse" }, action: "created", resource: "IntakeRecord", resourceId: "intake_001", details: { source: "walk-in" }, ipAddress: "10.0.1.23", userAgent: "ClinicalWorkstation/2.1" },
  { id: "2", timestamp: "2024-12-05T08:15:00Z", actor: { id: "dr_001", name: "Dr. James Wilson", role: "Attending" }, action: "review", resource: "IntakeRecord", resourceId: "intake_001", details: { decision: "accept", notes: "Appropriate for cardiology" }, ipAddress: "10.0.1.45", userAgent: "ClinicalWorkstation/2.1" },
  { id: "3", timestamp: "2024-12-05T08:30:00Z", actor: { id: "sys_001", name: "System", role: "Automation" }, action: "escalated", resource: "ConsentRecord", resourceId: "consent_001", details: { reason: "minor_patient" }, ipAddress: "internal", userAgent: "IntakeBot/1.0" },
];

const Page = () => {
  const { addToast } = useToast();
  const helpers = toastHelpers();
  const [showConsent, setShowConsent] = useState(false);
  const [banners, setBanners] = useState([
    { id: "1", priority: "medium" as const, message: "High volume expected today - 15 intakes pending", onDismiss: () => { setBanners((b) => b.filter((x) => x.id !== "1")); }, onEscalate: () => {} },
  ]);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  const handleSubmit = async (data: Record<string, unknown>) => {
    await new Promise(r => setTimeout(r, 500));
    addToast(helpers.success("Intake Submitted", `Patient ${data.firstName} ${data.lastName} registered`));
  };

  const handleBulkAction = (action: string) => {
    addToast(helpers.info("Bulk Action", `${action} applied to ${selectedRows.size} records`));
    setSelectedRows(new Set());
  };

  return (
    <div style={{ maxWidth: "1400px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "var(--spacing-6)" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--spacing-4)", flexWrap: "wrap" }}>
        <div>
          <h1 style={{ fontSize: "var(--font-size-h1)", margin: 0 }}>Operations Console</h1>
          <p style={{ margin: "var(--spacing-1) 0 0", color: "var(--color-text-secondary)" }}>Clinical Intake Workflow — Live Queue</p>
        </div>
        <div style={{ display: "flex", gap: "var(--spacing-3)" }}>
          <Button variant="secondary" onClick={() => addToast(helpers.info("Refresh", "Queue refreshed"))}>Refresh</Button>
          <Button variant="primary" onClick={() => setShowConsent(true)}>New Intake</Button>
        </div>
      </header>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
        {banners.map(b => (
          <EscalationBanner key={b.id} {...b} />
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "var(--spacing-6)" }}>
        <section aria-labelledby="queue-heading" style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--spacing-3)" }}>
            <h2 id="queue-heading" style={{ fontSize: "var(--font-size-h3)", margin: 0 }}>Intake Queue</h2>
            <div style={{ display: "flex", gap: "var(--spacing-2)" }}>
              <ReviewStateIndicator state="pending" label="5 Pending" size="sm" />
              <ReviewStateIndicator state="review" label="3 In Review" size="sm" />
              <ReviewStateIndicator state="escalated" label="1 Escalated" size="sm" />
            </div>
          </div>
          <DataTable
            data={mockAuditEntries}
            columns={[
              { key: "timestamp", label: "Time", sortable: true, width: "140px", render: (v: unknown) => new Date(String(v)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
              { key: "actor", label: "Actor", sortable: true, width: "200px", render: (v: unknown) => { const a = v as { name: string; role: string }; return <><strong>{a.name}</strong><br/><span style={{fontSize:"var(--font-size-caption)",color:"var(--color-text-tertiary)"}}>{a.role}</span></>; } },
              { key: "action", label: "Action", sortable: true, width: "120px", render: (v: unknown) => { const s = (v as string) || "pending"; return <ReviewStateBadge state={s === "created" ? "pending" : s === "review" ? "review" : s === "escalated" ? "escalated" : "approved"} size="sm" />; } },
              { key: "resource", label: "Resource", sortable: true, width: "140px" },
              { key: "resourceId", label: "ID", sortable: true, width: "120px" },
            ]}
            keyExtractor={r => r.id}
            selectionMode="multiple"
            selectedKeys={selectedRows}
            onSelectionChange={setSelectedRows}
            onRowClick={(row) => addToast(helpers.info("Row Clicked", `Viewing ${row.resourceId}`))}
            pageSize={5}
            striped
          />
          {selectedRows.size > 0 && (
            <div style={{ display: "flex", gap: "var(--spacing-2)", padding: "var(--spacing-3)", background: "var(--color-brand-primary-light)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-brand-primary)" }}>
              <span style={{ fontSize: "var(--font-size-body-sm)", color: "var(--color-brand-primary-hover)", fontWeight: 600 }}>{selectedRows.size} selected</span>
              <Button variant="ghost" size="sm" onClick={() => handleBulkAction("Assign")}>Assign</Button>
              <Button variant="ghost" size="sm" onClick={() => handleBulkAction("Escalate")}>Escalate</Button>
              <Button variant="destructive" size="sm" onClick={() => handleBulkAction("Reject")}>Reject</Button>
            </div>
          )}
        </section>

        <aside style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
          <div style={{ background: "var(--color-surface-primary)", border: "1px solid var(--color-border-primary)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-4)" }}>
            <h3 style={{ margin: "0 0 var(--spacing-4)", fontSize: "var(--font-size-h4)" }}>Quick Actions</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2)" }}>
              <Button variant="primary" fullWidth onClick={() => setShowConsent(true)}>New Patient Intake</Button>
              <Button variant="secondary" fullWidth onClick={() => addToast(helpers.info("Export", "Queue exported to CSV"))}>Export Queue</Button>
              <Button variant="ghost" fullWidth onClick={() => addToast(helpers.info("Settings", "Opening settings"))}>Settings</Button>
            </div>
          </div>

          <div style={{ background: "var(--color-surface-primary)", border: "1px solid var(--color-border-primary)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-4)" }}>
            <h3 style={{ margin: "0 0 var(--spacing-4)", fontSize: "var(--font-size-h4)" }}>Filters</h3>
            <FieldSelect label="Department" placeholder="All departments" options={[{value:"",label:"All"},{value:"cardiology",label:"Cardiology"},{value:"neurology",label:"Neurology"},{value:"orthopedics",label:"Orthopedics"}]} style={{ marginBottom: "var(--spacing-3)" }} />
            <FieldSelect label="Priority" placeholder="All priorities" options={[{value:"",label:"All"},{value:"routine",label:"Routine"},{value:"urgent",label:"Urgent"},{value:"emergent",label:"Emergent"}]} style={{ marginBottom: "var(--spacing-3)" }} />
            <FieldSelect label="Status" placeholder="All statuses" options={[{value:"",label:"All"},{value:"pending",label:"Pending"},{value:"review",label:"In Review"},{value:"approved",label:"Approved"},{value:"escalated",label:"Escalated"}]} />
          </div>

          <AuditLogViewer entries={mockAuditEntries} pageSize={3} />
        </aside>
      </div>

      <ConsentModal
        isOpen={showConsent}
        onClose={() => setShowConsent(false)}
        onSubmit={(accepted) => { if (accepted) addToast(helpers.success("Consent Given", "Patient consent recorded")); setShowConsent(false); }}
        title="New Patient Consent"
        content={<p>By proceeding, you confirm this patient has provided informed consent for clinical intake and data processing per institutional policy and HIPAA regulations.</p>}
        version="2.1"
        requireExplicitAction={true}
        escalationTrigger={() => addToast(helpers.warning("Escalated", "Human review requested for consent"))}
      />
    </div>
  );
};

export const Default: Story = { render: () => <Page /> };

export const NarrowViewport: Story = {
  render: () => <Page />,
  parameters: { viewport: { defaultViewport: "mobile1" } },
};

export const LoadingState: Story = {
  render: () => (
    <div style={{ padding: "var(--spacing-6)", maxWidth: "1400px", margin: "0 auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: "var(--spacing-6)" }}>
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  ),
};

export const EmptyQueue: Story = {
  render: () => (
    <div style={{ padding: "var(--spacing-6)", maxWidth: "1400px", margin: "0 auto" }}>
      <EmptyState title="No Pending Intakes" description="All caught up! New intakes will appear here." action={{ label: "Create Test Intake", onClick: fn() }} size="lg" />
    </div>
  ),
};