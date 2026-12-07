import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { AuditLogViewer, type AuditLogEntry } from "./AuditLogViewer";

const mockEntries: AuditLogEntry[] = [
  {
    id: "1",
    timestamp: "2024-12-05T10:30:00Z",
    actor: { id: "usr_001", name: "Dr. Sarah Chen", role: "Physician" },
    action: "created",
    resource: "IntakeForm",
    resourceId: "form_789",
    details: { step: "demographics", fields: 12 },
    ipAddress: "192.168.1.45",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)...",
  },
  {
    id: "2",
    timestamp: "2024-12-05T10:35:00Z",
    actor: { id: "usr_002", name: "Nurse Jamie", role: "Nurse" },
    action: "review",
    resource: "IntakeForm",
    resourceId: "form_789",
    details: { outcome: "approved", notes: "All fields complete" },
    ipAddress: "192.168.1.46",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)...",
  },
  {
    id: "3",
    timestamp: "2024-12-05T11:00:00Z",
    actor: { id: "sys_001", name: "System", role: "Automation" },
    action: "escalated",
    resource: "ConsentRecord",
    resourceId: "consent_456",
    details: { reason: "missing_signature", escalatedTo: "compliance_team" },
    ipAddress: "internal",
    userAgent: "ClinicalIntakeBot/1.0",
  },
  {
    id: "4",
    timestamp: "2024-12-05T11:15:00Z",
    actor: { id: "usr_003", name: "Admin User", role: "Compliance" },
    action: "approved",
    resource: "ConsentRecord",
    resourceId: "consent_456",
    details: { reviewNotes: "Signature added retroactively" },
    ipAddress: "192.168.1.50",
    userAgent: "Mozilla/5.0 (X11; Linux x86_64)...",
  },
  {
    id: "5",
    timestamp: "2024-12-05T12:00:00Z",
    actor: { id: "usr_001", name: "Dr. Sarah Chen", role: "Physician" },
    action: "updated",
    resource: "IntakeForm",
    resourceId: "form_789",
    details: { step: "clinical_history", changedFields: ["diagnosis", "medications"] },
    ipAddress: "192.168.1.45",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)...",
  },
];

const meta: Meta<typeof AuditLogViewer> = {
  title: "Components/AuditLogViewer",
  component: AuditLogViewer,
  parameters: { layout: "centered", docs: { description: { component: "Virtualized audit log with sorting, filtering, pagination, and expandable rows." } } },
  tags: ["autodocs"],
  argTypes: {
    loading: { control: "boolean" },
    error: { control: "text" },
    pageSize: { control: { type: "number", min: 5, max: 50, step: 5 } },
    onPageChange: { action: "pageChanged" },
    onFilterChange: { action: "filterChanged" },
  },
};

export default meta;
type Story = StoryObj<typeof AuditLogViewer>;

export const Default: Story = { args: { entries: mockEntries } };

export const WithFilters: Story = { args: { entries: mockEntries } };

export const Loading: Story = { args: { entries: [], loading: true } };

export const Error: Story = { args: { entries: [], error: "Failed to load audit log. Please try again." } };

export const Empty: Story = { args: { entries: [], emptyMessage: "No audit entries for this patient." } };

export const Dense: Story = { args: { entries: mockEntries, pageSize: 3 } };

export const NarrowViewport: Story = {
  render: () => <AuditLogViewer entries={mockEntries} pageSize={5} />,
  parameters: { viewport: { defaultViewport: "mobile1" } },
};