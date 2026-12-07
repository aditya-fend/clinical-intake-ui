import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  parameters: {
    layout: "centered",
    docs: { description: { component: "Accessible button with loading state, variants, and sizes." } },
  },
  tags: ["autodocs"],
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "ghost", "destructive"] },
    size: { control: "select", options: ["sm", "md", "lg"] },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
    fullWidth: { control: "boolean" },
    onClick: { action: "clicked" },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { variant: "primary", children: "Primary Button" } };
export const Secondary: Story = { args: { variant: "secondary", children: "Secondary Button" } };
export const Ghost: Story = { args: { variant: "ghost", children: "Ghost Button" } };
export const Destructive: Story = { args: { variant: "destructive", children: "Destructive Button" } };

export const Small: Story = { args: { size: "sm", children: "Small" } };
export const Medium: Story = { args: { size: "md", children: "Medium" } };
export const Large: Story = { args: { size: "lg", children: "Large" } };

export const Loading: Story = { args: { loading: true, children: "Loading..." } };
export const Disabled: Story = { args: { disabled: true, children: "Disabled" } };
export const FullWidth: Story = { args: { fullWidth: true, children: "Full Width" } };

export const AllStates: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--spacing-4)", alignItems: "center" }}>
      <Button variant="primary" onClick={fn()}>
        Primary
      </Button>
      <Button variant="secondary" onClick={fn()}>
        Secondary
      </Button>
      <Button variant="ghost" onClick={fn()}>
        Ghost
      </Button>
      <Button variant="destructive" onClick={fn()}>
        Destructive
      </Button>
      <Button variant="primary" size="sm" onClick={fn()}>
        Small
      </Button>
      <Button variant="primary" size="lg" onClick={fn()}>
        Large
      </Button>
      <Button variant="primary" loading onClick={fn()}>
        Loading
      </Button>
      <Button variant="primary" disabled onClick={fn()}>
        Disabled
      </Button>
    </div>
  ),
};

export const KeyboardFocus: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--spacing-4)", flexWrap: "wrap" }}>
      <Button variant="primary" onClick={fn()}>
        Tab to me
      </Button>
      <Button variant="secondary" onClick={fn()}>
        And me
      </Button>
      <Button variant="ghost" onClick={fn()}>
        Me too
      </Button>
    </div>
  ),
  parameters: { a11y: { config: { rules: [{ id: "focus-visible", enabled: true }] } } },
};

export const NarrowViewport: Story = {
  render: () => (
    <div style={{ width: "320px", display: "flex", flexDirection: "column", gap: "var(--spacing-3)" }}>
      <Button variant="primary" fullWidth onClick={fn()}>
        Full Width Primary
      </Button>
      <Button variant="secondary" fullWidth onClick={fn()}>
        Full Width Secondary
      </Button>
      <Button variant="ghost" fullWidth onClick={fn()}>
        Full Width Ghost
      </Button>
    </div>
  ),
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
