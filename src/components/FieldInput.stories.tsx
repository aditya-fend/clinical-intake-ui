import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { FieldInput } from "./FieldInput";

const meta: Meta<typeof FieldInput> = {
  title: "Components/FieldInput",
  component: FieldInput,
  parameters: { layout: "centered", docs: { description: { component: "Accessible text input with label, error, hint, and validation states." } } },
  tags: ["autodocs"],
  argTypes: {
    type: { control: "select", options: ["text", "email", "password", "number", "tel", "url", "date", "search"] },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    error: { control: "text" },
    hint: { control: "text" },
    onChange: { action: "changed" },
    onBlur: { action: "blurred" },
  },
};

export default meta;
type Story = StoryObj<typeof FieldInput>;

export const Default: Story = { args: { label: "Email", placeholder: "you@example.com", type: "email" } };
export const WithError: Story = { args: { label: "Email", value: "invalid", error: "Enter a valid email address", type: "email" } };
export const WithHint: Story = { args: { label: "Password", type: "password", hint: "Must be at least 8 characters" } };
export const Required: Story = { args: { label: "Full Name", required: true, placeholder: "John Doe" } };
export const Disabled: Story = { args: { label: "Disabled Field", value: "Cannot edit", disabled: true } };
export const ReadOnly: Story = { args: { label: "Read Only", value: "Pre-filled value", readOnly: true } };

export const AllStates: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-6)", width: "320px" }}>
      <FieldInput label="Default" placeholder="Enter text" />
      <FieldInput label="With Error" value="invalid" error="This field has an error" />
      <FieldInput label="With Hint" placeholder="Enter text" hint="Helper text appears here" />
      <FieldInput label="Required" required placeholder="Required field" />
      <FieldInput label="Disabled" value="Cannot edit" disabled />
      <FieldInput label="Read Only" value="Pre-filled value" readOnly />
      <FieldInput label="Password" type="password" placeholder="Enter password" />
      <FieldInput label="Number" type="number" placeholder="Enter number" min="0" max="100" />
    </div>
  ),
};

export const NarrowViewport: Story = {
  render: () => (
    <div style={{ width: "320px", display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
      <FieldInput label="Email" type="email" placeholder="you@example.com" />
      <FieldInput label="Required Field" required placeholder="This is required" />
      <FieldInput label="With Error" value="bad" error="Invalid input" />
    </div>
  ),
  parameters: { viewport: { defaultViewport: "mobile1" } },
};

export const KeyboardFocus: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)", width: "320px" }}>
      <FieldInput label="First Field" placeholder="Tab here first" />
      <FieldInput label="Second Field" placeholder="Then here" />
      <FieldInput label="Third Field" placeholder="And here" />
    </div>
  ),
};