import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { EscalationBanner, EscalationBannerList } from "./EscalationBanner";

const meta: Meta<typeof EscalationBanner> = {
  title: "Components/EscalationBanner",
  component: EscalationBanner,
  parameters: {
    layout: "centered",
    docs: {
      description: { component: "Accessible escalation banner with priority levels, dismiss, and escalate actions." },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    priority: { control: "select", options: ["low", "medium", "high", "critical"] },
    dismissible: { control: "boolean" },
    onDismiss: { action: "dismissed" },
    onEscalate: { action: "escalated" },
  },
};

export default meta;
type Story = StoryObj<typeof EscalationBanner>;

export const Low: Story = { args: { priority: "low", message: "New feature available in the latest update." } };
export const Medium: Story = { args: { priority: "medium", message: "Your session will expire in 5 minutes." } };
export const High: Story = {
  args: { priority: "high", message: "Action required: Consent version 2.0 needs review." },
};
export const Critical: Story = {
  args: { priority: "critical", message: "CRITICAL: Patient data access violation detected." },
};

export const AllPriorities: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)", width: "500px" }}>
      <EscalationBanner
        priority="low"
        message="Informational: New guidelines published."
        onDismiss={fn()}
        onEscalate={fn()}
      />
      <EscalationBanner
        priority="medium"
        message="Warning: Draft not saved for 30 minutes."
        onDismiss={fn()}
        onEscalate={fn()}
      />
      <EscalationBanner
        priority="high"
        message="High Priority: Escalation deadline approaching."
        onDismiss={fn()}
        onEscalate={fn()}
      />
      <EscalationBanner
        priority="critical"
        message="CRITICAL: System maintenance in 10 minutes."
        onDismiss={fn()}
        onEscalate={fn()}
      />
    </div>
  ),
};

export const NotDismissible: Story = {
  args: {
    priority: "critical",
    message: "Critical system alert - cannot be dismissed.",
    dismissible: false,
    onEscalate: fn(),
  },
};

export const BannerList: Story = {
  render: () => (
    <EscalationBannerList
      banners={[
        { id: "1", priority: "low", message: "Info: Update available.", onDismiss: fn(), onEscalate: fn() },
        { id: "2", priority: "medium", message: "Warning: Session expiring.", onDismiss: fn(), onEscalate: fn() },
        { id: "3", priority: "high", message: "High: Review required.", onDismiss: fn(), onEscalate: fn() },
      ]}
    />
  ),
};

export const NarrowViewport: Story = {
  render: () => (
    <div style={{ width: "320px" }}>
      <EscalationBanner
        priority="high"
        message="This is a high priority message on a narrow viewport."
        onDismiss={fn()}
        onEscalate={fn()}
      />
      <EscalationBanner priority="critical" message="Critical alert on mobile." onDismiss={fn()} onEscalate={fn()} />
    </div>
  ),
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
