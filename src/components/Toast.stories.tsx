import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { ToastProvider, useToast, toastHelpers } from "./Toast";
import { Button } from "./Button";

const meta: Meta<typeof ToastProvider> = {
  title: "Components/Toast",
  component: ToastProvider,
  parameters: {
    layout: "centered",
    docs: {
      description: { component: "Accessible toast notifications with queue, progress bar, and action buttons." },
    },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ToastProvider>;

const Demo = () => {
  const { addToast } = useToast();
  const helpers = toastHelpers();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-3)" }}>
      <Button onClick={() => addToast(helpers.success("Success!", "Operation completed successfully"))}>
        Show Success
      </Button>
      <Button onClick={() => addToast(helpers.error("Error!", "Something went wrong", { persistent: true }))}>
        Show Error (Persistent)
      </Button>
      <Button onClick={() => addToast(helpers.warning("Warning", "This action may have consequences"))}>
        Show Warning
      </Button>
      <Button onClick={() => addToast(helpers.info("Info", "New feature available"))}>Show Info</Button>
      <Button onClick={() => addToast(helpers.default("Default", "Plain notification"))}>Show Default</Button>
      <Button
        onClick={() =>
          addToast(helpers.success("With Action", "Changes saved", { action: { label: "Undo", onClick: fn() } }))
        }
      >
        With Action
      </Button>
    </div>
  );
};

export const AllTypes: Story = {
  render: () => (
    <ToastProvider>
      <Demo />
    </ToastProvider>
  ),
};

const MultipleDemo = () => {
  const { addToast } = useToast();
  const helpers = toastHelpers();
  return (
    <Button
      onClick={() => {
        addToast(helpers.success("First", "First toast"));
        addToast(helpers.warning("Second", "Second toast"));
        addToast(helpers.error("Third", "Third toast"));
      }}
    >
      Show 3 Toasts
    </Button>
  );
};

export const Multiple: Story = {
  render: () => (
    <ToastProvider>
      <MultipleDemo />
    </ToastProvider>
  ),
};
