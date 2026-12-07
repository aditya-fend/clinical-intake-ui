import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { FieldCheckbox } from "./FieldCheckbox";

const meta: Meta<typeof FieldCheckbox> = {
  title: "Components/FieldCheckbox",
  component: FieldCheckbox,
  parameters: { layout: "centered", docs: { description: { component: "Accessible checkbox with label, error, hint, and indeterminate state." } } },
  tags: ["autodocs"],
  argTypes: {
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    indeterminate: { control: "boolean" },
    error: { control: "text" },
    hint: { control: "text" },
    onChange: { action: "changed" },
    onBlur: { action: "blurred" },
  },
};

export default meta;
type Story = StoryObj<typeof FieldCheckbox>;

export const Default: Story = { args: { label: "I agree to the terms" } };
export const Checked: Story = { args: { label: "I agree to the terms", defaultChecked: true } };
export const WithError: Story = { args: { label: "I agree to the terms", error: "You must agree to continue", required: true } };
export const WithHint: Story = { args: { label: "Subscribe to newsletter", hint: "We send updates weekly" } };
export const Required: Story = { args: { label: "Required agreement", required: true } };
export const Disabled: Story = { args: { label: "Disabled checkbox", disabled: true } };
export const ReadOnly: Story = { args: { label: "Read only", defaultChecked: true, readOnly: true } };
export const Indeterminate: Story = { args: { label: "Partial selection", indeterminate: true } };

export const AllStates: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-6)" }}>
      <FieldCheckbox label="Default" />
      <FieldCheckbox label="Checked" defaultChecked={true} />
      <FieldCheckbox label="With Error" error="Required" required />
      <FieldCheckbox label="With Hint" hint="Optional description" />
      <FieldCheckbox label="Required" required />
      <FieldCheckbox label="Disabled" disabled />
      <FieldCheckbox label="Read Only" defaultChecked={true} readOnly={true} />
      <FieldCheckbox label="Indeterminate" indeterminate={true} />
    </div>
  ),
};

export const NarrowViewport: Story = {
  render: () => (
    <div style={{ width: "320px", display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
      <FieldCheckbox label="I agree to terms and conditions" required />
      <FieldCheckbox label="Subscribe to newsletter" hint="Weekly updates" />
      <FieldCheckbox label="Required field" error="Must agree" required />
    </div>
  ),
  parameters: { viewport: { defaultViewport: "mobile1" } },
};