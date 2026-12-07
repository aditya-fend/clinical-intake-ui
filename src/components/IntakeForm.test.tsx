import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { IntakeForm, type FormStep } from "./IntakeForm";

const mockSteps: FormStep[] = [
  {
    id: "step1",
    title: "Step 1",
    fields: [
      { name: "firstName", label: "First Name", type: "text", required: true },
      { name: "lastName", label: "Last Name", type: "text", required: true },
    ],
  },
  {
    id: "step2",
    title: "Step 2",
    fields: [{ name: "email", label: "Email", type: "email", required: true }],
  },
];

const consentConfig = {
  version: "1.0",
  content: <p>Consent content</p>,
  required: true,
};

describe("IntakeForm", () => {
  it("renders step indicators", () => {
    render(<IntakeForm steps={mockSteps} consentConfig={consentConfig} onSubmit={vi.fn()} />);
    expect(screen.getAllByText(/step 1/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/step 2/i).length).toBeGreaterThan(0);
  });

  it("shows first step fields", () => {
    render(<IntakeForm steps={mockSteps} consentConfig={consentConfig} onSubmit={vi.fn()} />);
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
  });

  it("navigates to next step", () => {
    render(<IntakeForm steps={mockSteps} consentConfig={consentConfig} onSubmit={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "John" } });
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  it("keeps inputs controlled while typing (no uncontrolled→controlled warning)", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<IntakeForm steps={mockSteps} consentConfig={consentConfig} onSubmit={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "John" } });
    const logged = errorSpy.mock.calls.flat().map(String).join("\n");
    expect(logged).not.toMatch(/uncontrolled input/);
    errorSpy.mockRestore();
  });

  it("goes back to previous step", () => {
    render(<IntakeForm steps={mockSteps} consentConfig={consentConfig} onSubmit={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "John" } });
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
  });

  it("disables continue until required fields are filled", () => {
    render(<IntakeForm steps={mockSteps} consentConfig={consentConfig} onSubmit={vi.fn()} />);
    expect(screen.getByRole("button", { name: /continue/i })).toBeDisabled();
  });

  it("calls onSubmit with all data", async () => {
    const onSubmit = vi.fn();
    render(<IntakeForm steps={mockSteps} consentConfig={consentConfig} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "John" } });
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "john@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /accept/i }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          consentGiven: true,
        }),
      );
    });
  });

  it("shows loading state", () => {
    render(<IntakeForm steps={mockSteps.slice(0, 1)} consentConfig={consentConfig} onSubmit={vi.fn()} loading />);
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("pre-fills initialData", () => {
    render(
      <IntakeForm
        steps={mockSteps}
        consentConfig={consentConfig}
        onSubmit={vi.fn()}
        initialData={{ firstName: "Jane" }}
      />,
    );
    expect(screen.getByLabelText(/first name/i)).toHaveValue("Jane");
  });

  it("shows consent step", () => {
    render(<IntakeForm steps={mockSteps} consentConfig={consentConfig} onSubmit={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "John" } });
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "john@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));
    expect(screen.getByRole("dialog", { name: /consent required/i })).toBeInTheDocument();
  });
});
