import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { FieldSelect, type SelectOption } from "./FieldSelect";

const options: SelectOption[] = [
  { value: "option1", label: "Option 1" },
  { value: "option2", label: "Option 2" },
  { value: "option3", label: "Option 3", disabled: true },
];

const meta: Meta<typeof FieldSelect> = {
  title: "Components/FieldSelect",
  component: FieldSelect,
  parameters: { layout: "centered", docs: { description: { component: "Accessible select dropdown with options, error, and hint states." } } },
  tags: ["autodocs"],
  argTypes: {
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    multiple: { control: "boolean" },
    error: { control: "text" },
    hint: { control: "text" },
    onChange: { action: "changed" },
    onBlur: { action: "blurred" },
  },
};

export default meta;
type Story = StoryObj<typeof FieldSelect>;

export const Default: Story = { args: { label: "Country", placeholder: "Select a country", options } };
export const WithError: Story = { args: { label: "Country", value: "", error: "Please select a country", options } };
export const WithHint: Story = { args: { label: "Country", placeholder: "Select...", hint: "Choose your country of residence", options } };
export const Required: Story = { args: { label: "Country", required: true, placeholder: "Required", options } };
export const Disabled: Story = { args: { label: "Country", value: "option1", disabled: true, options } };
export const Multiple: Story = { args: { label: "Countries", multiple: true, placeholder: "Select multiple", options } };

export const AllStates: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-6)", width: "320px" }}>
      <FieldSelect label="Default" placeholder="Select..." options={options} />
      <FieldSelect label="With Error" error="Selection required" options={options} />
      <FieldSelect label="With Hint" placeholder="Select..." hint="Pick one" options={options} />
      <FieldSelect label="Required" required placeholder="Required" options={options} />
      <FieldSelect label="Disabled" value="option1" disabled options={options} />
      <FieldSelect label="Multiple" multiple placeholder="Select multiple" options={options} />
    </div>
  ),
};

export const NarrowViewport: Story = {
  render: () => (
    <div style={{ width: "320px", display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
      <FieldSelect label="Country" placeholder="Select country" options={options} />
      <FieldSelect label="Required" required placeholder="Required" options={options} />
    </div>
  ),
  parameters: { viewport: { defaultViewport: "mobile1" } },
};