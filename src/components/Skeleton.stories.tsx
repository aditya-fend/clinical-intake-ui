import type { Meta, StoryObj } from "@storybook/react";
import { Skeleton, SkeletonTableRow, SkeletonCard, SkeletonForm } from "./Skeleton";

const meta: Meta<typeof Skeleton> = {
  title: "Components/Skeleton",
  component: Skeleton,
  parameters: {
    layout: "centered",
    docs: { description: { component: "Loading skeletons matching final layout for zero layout shift." } },
  },
  tags: ["autodocs"],
  argTypes: {
    variant: { control: "select", options: ["text", "circular", "rectangular", "table-row", "card"] },
    lines: { control: { type: "number", min: 1, max: 10, step: 1 } },
  },
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Text: Story = { args: { variant: "text", width: "300px" } };
export const Circular: Story = { args: { variant: "circular", width: "48px", height: "48px" } };
export const Rectangular: Story = { args: { variant: "rectangular", width: "300px", height: "120px" } };
export const MultiLine: Story = { args: { variant: "text", lines: 4, width: "400px" } };

export const TableRows: Story = {
  render: () => (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th style={{ padding: "var(--spacing-3)", textAlign: "left" }}>Name</th>
          <th style={{ padding: "var(--spacing-3)", textAlign: "left" }}>Status</th>
          <th style={{ padding: "var(--spacing-3)", textAlign: "left" }}>Role</th>
        </tr>
      </thead>
      <SkeletonTableRow columns={3} />
    </table>
  ),
};

export const Cards: Story = {
  render: () => (
    <div
      style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "var(--spacing-4)" }}
    >
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  ),
};

export const Form: Story = { render: () => <SkeletonForm fields={5} /> };

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-6)", width: "400px" }}>
      <Skeleton variant="circular" width="48px" height="48px" />
      <Skeleton variant="rectangular" width="100%" height="160px" />
      <Skeleton variant="text" lines={3} />
      <Skeleton variant="text" width="60%" />
      <SkeletonTableRow columns={4} />
    </div>
  ),
};
