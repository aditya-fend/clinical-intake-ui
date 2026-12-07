import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { EmptyState, ErrorState, LoadingState } from "./EmptyState";

const meta: Meta<typeof EmptyState> = {
  title: "Components/EmptyState",
  component: EmptyState,
  parameters: {
    layout: "centered",
    docs: { description: { component: "Empty, error, and loading states with consistent styling and actions." } },
  },
  tags: ["autodocs"],
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
  },
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = { args: { title: "No Data", description: "There are no records to display." } };
export const WithAction: Story = {
  args: {
    title: "No Patients",
    description: "Get started by adding your first patient.",
    action: { label: "Add Patient", onClick: fn() },
  },
};
export const WithTwoActions: Story = {
  args: {
    title: "No Results",
    description: "Try adjusting your search or filters.",
    action: { label: "Clear Filters", onClick: fn() },
    secondaryAction: { label: "New Search", onClick: fn() },
  },
};
export const Small: Story = { args: { title: "Empty", description: "Small empty state", size: "sm" } };
export const Large: Story = {
  args: { title: "Large Empty State", description: "For full-page empty states", size: "lg" },
};

export const Error: Story = {
  render: () => (
    <ErrorState
      title="Failed to Load"
      description="Unable to fetch data. Please check your connection."
      onRetry={fn()}
    />
  ),
};
export const ErrorDismissible: Story = {
  render: () => <ErrorState title="Error" description="Something went wrong." onRetry={fn()} onDismiss={fn()} />,
};

export const Loading: Story = {
  render: () => <LoadingState title="Loading patients..." description="Please wait while we fetch the data." />,
};
