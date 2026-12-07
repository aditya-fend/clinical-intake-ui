import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { useState } from "react";
import { ConsentModal, ConsentRecordDisplay, type ConsentRecord } from "./ConsentModal";
import { Button } from "./Button";

const mockContent = (
  <div>
    <p>
      By accepting, you authorize the processing of your health data for clinical intake purposes in accordance with
      HIPAA and local regulations.
    </p>
    <ul style={{ marginTop: "var(--spacing-3)", paddingLeft: "var(--spacing-6)" }}>
      <li>Data will be stored securely for 7 years</li>
      <li>You may withdraw consent at any time</li>
      <li>Withdrawal does not affect prior processing</li>
    </ul>
  </div>
);

const mockRecords: ConsentRecord[] = [
  { id: "1", version: "1.0", timestamp: "2024-01-15T10:30:00Z", userAgent: "Mozilla/5.0...", accepted: true },
  {
    id: "2",
    version: "1.1",
    timestamp: "2024-06-20T14:15:00Z",
    userAgent: "Mozilla/5.0...",
    accepted: true,
    withdrawnAt: "2024-07-01T09:00:00Z",
  },
  { id: "3", version: "2.0", timestamp: "2024-11-01T08:00:00Z", userAgent: "Mozilla/5.0...", accepted: true },
];

const meta: Meta<typeof ConsentModal> = {
  title: "Components/ConsentModal",
  component: ConsentModal,
  parameters: {
    layout: "centered",
    docs: {
      description: { component: "Accessible consent modal with focus trap, version tracking, and withdrawal flow." },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    isOpen: { control: "boolean" },
    version: { control: "text" },
    requireExplicitAction: { control: "boolean" },
    loading: { control: "boolean" },
    onClose: { action: "closed" },
    onSubmit: { action: "submitted" },
  },
};

export default meta;
type Story = StoryObj<typeof ConsentModal>;

const DefaultDemo = (args: Partial<React.ComponentProps<typeof ConsentModal>>) => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Consent Modal</Button>
      <ConsentModal
        {...args}
        isOpen={open}
        onClose={() => setOpen(false)}
        onSubmit={fn()}
        content={mockContent}
        version="2.0"
      />
    </>
  );
};

export const Default: Story = {
  render: (args) => <DefaultDemo {...args} />,
  args: { title: "Clinical Data Consent", requireExplicitAction: true },
};

const WithEscalationDemo = (args: Partial<React.ComponentProps<typeof ConsentModal>>) => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open with Escalation</Button>
      <ConsentModal
        {...args}
        isOpen={open}
        onClose={() => setOpen(false)}
        onSubmit={fn()}
        content={mockContent}
        version="2.0"
        escalationTrigger={fn()}
      />
    </>
  );
};

export const WithEscalation: Story = {
  render: (args) => <WithEscalationDemo {...args} />,
  args: { title: "Clinical Data Consent", requireExplicitAction: true },
};

const WithdrawalFlowDemo = (args: Partial<React.ComponentProps<typeof ConsentModal>>) => {
  const [open, setOpen] = useState(true);
  const [records, setRecords] = useState(mockRecords);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open Consent Modal</Button>
      <ConsentModal
        {...args}
        isOpen={open}
        onClose={() => setOpen(false)}
        onSubmit={(accepted) => {
          const newRecord: ConsentRecord = {
            id: crypto.randomUUID(),
            version: "2.0",
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            accepted,
            withdrawnAt: accepted ? undefined : new Date().toISOString(),
          };
          setRecords((prev) => [...prev, newRecord]);
          setOpen(false);
        }}
        content={mockContent}
        version="2.0"
      />
      <ConsentRecordDisplay records={records} onWithdraw={fn()} />
    </div>
  );
};

export const WithdrawalFlow: Story = {
  render: (args) => <WithdrawalFlowDemo {...args} />,
  args: { title: "Clinical Data Consent", version: "2.0", requireExplicitAction: true },
};

export const LoadingState: Story = {
  render: () => (
    <ConsentModal isOpen={true} onClose={fn()} onSubmit={fn()} content={mockContent} version="2.0" loading={true} />
  ),
};
