import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { ReviewStateIndicator, ReviewStateBadge, type ReviewState } from "./ReviewStateIndicator";

const states: ReviewState[] = ["pending", "review", "approved", "escalated", "rejected"];

const meta: Meta<typeof ReviewStateIndicator> = {
  title: "Components/ReviewStateIndicator",
  component: ReviewStateIndicator,
  parameters: {
    layout: "centered",
    docs: { description: { component: "Accessible status indicator with loading skeleton and badge variants." } },
  },
  tags: ["autodocs"],
  argTypes: {
    state: { control: "select", options: states },
    size: { control: "select", options: ["sm", "md", "lg"] },
    loading: { control: "boolean" },
    showLabel: { control: "boolean" },
    onClick: { action: "clicked" },
  },
};

export default meta;
type Story = StoryObj<typeof ReviewStateIndicator>;

export const Pending: Story = { args: { state: "pending" } };
export const Review: Story = { args: { state: "review" } };
export const Approved: Story = { args: { state: "approved" } };
export const Escalated: Story = { args: { state: "escalated" } };
export const Rejected: Story = { args: { state: "rejected" } };

export const AllStates: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--spacing-4)", alignItems: "center" }}>
      {states.map((state) => (
        <ReviewStateIndicator key={state} state={state} onClick={fn()} />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} style={{ display: "flex", gap: "var(--spacing-4)", alignItems: "center" }}>
          <span style={{ width: "60px", fontSize: "var(--font-size-caption)", color: "var(--color-text-tertiary)" }}>
            {size}
          </span>
          {states.map((state) => (
            <ReviewStateIndicator key={`${size}-${state}`} state={state} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--spacing-4)", alignItems: "center" }}>
      {states.map((state) => (
        <ReviewStateIndicator key={state} state={state} loading />
      ))}
    </div>
  ),
};

export const Badges: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--spacing-4)", alignItems: "center" }}>
      {states.map((state) => (
        <ReviewStateBadge key={state} state={state} count={Math.floor(Math.random() * 10) + 1} />
      ))}
    </div>
  ),
};

export const Clickable: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--spacing-4)", alignItems: "center" }}>
      {states.map((state) => (
        <ReviewStateIndicator
          key={state}
          state={state}
          onClick={fn()}
          aria-label={`${state} - click to view details`}
        />
      ))}
    </div>
  ),
};
