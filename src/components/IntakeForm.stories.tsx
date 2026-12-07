import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { useState } from "react";
import { IntakeForm, type FormStep } from "./IntakeForm";
import { Button } from "./Button";

const mockSteps: FormStep[] = [
  {
    id: "demographics",
    title: "Demographics",
    fields: [
      { name: "firstName", label: "First Name", type: "text", required: true, placeholder: "John" },
      { name: "lastName", label: "Last Name", type: "text", required: true, placeholder: "Doe" },
      { name: "email", label: "Email", type: "email", required: true, placeholder: "john@example.com" },
      { name: "dob", label: "Date of Birth", type: "date", required: true },
      { name: "phone", label: "Phone", type: "text", placeholder: "+1 (555) 123-4567" },
    ],
  },
  {
    id: "clinical",
    title: "Clinical History",
    fields: [
      {
        name: "conditions",
        label: "Current Conditions",
        type: "textarea",
        hint: "List any current medical conditions",
      },
      { name: "medications", label: "Medications", type: "textarea", hint: "Current medications and dosages" },
      { name: "allergies", label: "Allergies", type: "textarea", hint: "Known allergies or 'None'" },
    ],
  },
  {
    id: "consent",
    title: "Consent",
    fields: [
      { name: "consentGiven", label: "I consent to data processing", type: "checkbox", required: true },
      { name: "marketingOptIn", label: "Receive updates", type: "checkbox" },
    ],
  },
];

const consentConfig = {
  version: "2.1",
  content: (
    <div>
      <p>
        By accepting, you authorize the processing of your health data for clinical intake purposes in accordance with
        HIPAA and local regulations.
      </p>
    </div>
  ),
  required: true,
};

const meta: Meta<typeof IntakeForm> = {
  title: "Components/IntakeForm",
  component: IntakeForm,
  parameters: {
    layout: "centered",
    docs: {
      description: { component: "Multi-step intake form with draft persistence, validation, and consent flow." },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    loading: { control: "boolean" },
    onSubmit: { action: "submitted" },
    onSaveDraft: { action: "draftSaved" },
  },
};

export default meta;
type Story = StoryObj<typeof IntakeForm>;

export const Default: Story = {
  render: (args) => (
    <IntakeForm
      {...args}
      steps={mockSteps}
      consentConfig={consentConfig}
      onSubmit={async (data) => {
        await new Promise((r) => setTimeout(r, 1000));
        fn()(data);
      }}
      onSaveDraft={fn()}
    />
  ),
};

export const WithInitialData: Story = {
  render: (args) => (
    <IntakeForm
      {...args}
      steps={mockSteps}
      initialData={{ firstName: "John", lastName: "Doe", email: "john@example.com" }}
      consentConfig={consentConfig}
      onSubmit={async (data) => {
        await new Promise((r) => setTimeout(r, 1000));
        fn()(data);
      }}
    />
  ),
};

export const Loading: Story = {
  render: (args) => (
    <IntakeForm {...args} steps={mockSteps} consentConfig={consentConfig} loading={true} onSubmit={fn()} />
  ),
};

export const NarrowViewport: Story = {
  render: (args) => <IntakeForm {...args} steps={mockSteps} consentConfig={consentConfig} onSubmit={fn()} />,
  parameters: { viewport: { defaultViewport: "mobile1" } },
};

const SubmissionFlowDemo = () => {
  const [submitted, setSubmitted] = useState(false);
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  return (
    <div>
      {!submitted ? (
        <IntakeForm
          steps={mockSteps}
          consentConfig={consentConfig}
          onSubmit={async (d) => {
            await new Promise((r) => setTimeout(r, 1000));
            setData(d);
            setSubmitted(true);
          }}
        />
      ) : (
        <div style={{ padding: "var(--spacing-8)", textAlign: "center" }}>
          <h3>Submitted Successfully!</h3>
          <pre
            style={{
              textAlign: "left",
              maxWidth: "500px",
              margin: "var(--spacing-4) auto",
              padding: "var(--spacing-4)",
              background: "var(--color-surface-secondary)",
              borderRadius: "var(--radius-md)",
              overflow: "auto",
            }}
          >
            {JSON.stringify(data, null, 2)}
          </pre>
          <Button
            onClick={() => {
              setSubmitted(false);
              setData(null);
            }}
          >
            Submit Another
          </Button>
        </div>
      )}
    </div>
  );
};

export const SubmissionFlow: Story = {
  render: () => <SubmissionFlowDemo />,
};
