import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { OperationsConsole } from "./OperationsConsole";
import { ToastProvider } from "./Toast";
import { SkeletonCard } from "./Skeleton";
import { EmptyState } from "./EmptyState";

const meta: Meta = {
  title: "Page Composition/Intake Operations Console",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The app's home screen: intake queue, consent capture, escalation and audit trail assembled with page-level context. Submissions use a mocked API round-trip in Storybook.",
      },
    },
  },
  decorators: [
    (Story) => (
      <ToastProvider>
        <div style={{ minHeight: "100vh", background: "var(--color-background-secondary)" }}>
          <Story />
        </div>
      </ToastProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj;

const mockSubmit = async () => ({ referenceId: "INTAKE-DEMO01" });

export const Default: Story = { render: () => <OperationsConsole submitIntake={mockSubmit} /> };

export const NarrowViewport: Story = {
  render: () => <OperationsConsole submitIntake={mockSubmit} />,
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
      <EmptyState
        title="No Pending Intakes"
        description="All caught up! New intakes will appear here."
        action={{ label: "Create Test Intake", onClick: fn() }}
        size="lg"
      />
    </div>
  ),
};
