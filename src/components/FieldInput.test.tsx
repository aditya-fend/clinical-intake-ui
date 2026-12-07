import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FieldInput } from "./FieldInput";

describe("FieldInput", () => {
  it("renders label and input", () => {
    render(<FieldInput label="Email" placeholder="you@example.com" />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/you@example.com/i)).toBeInTheDocument();
  });

  it("associates error via aria-describedby", () => {
    render(<FieldInput label="Email" error="Invalid email" />);
    const input = screen.getByLabelText(/email/i);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", expect.stringContaining("error"));
    expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
  });

  it("associates hint via aria-describedby", () => {
    render(<FieldInput label="Password" hint="Min 8 chars" />);
    const input = screen.getByLabelText(/password/i);
    expect(input).toHaveAttribute("aria-describedby", expect.stringContaining("hint"));
    expect(screen.getByText(/min 8 chars/i)).toBeInTheDocument();
  });

  it("marks required in aria", () => {
    render(<FieldInput label="Name" required />);
    const input = screen.getByLabelText(/name/i);
    expect(input).toHaveAttribute("aria-required", "true");
  });

  it("disables input when disabled", () => {
    render(<FieldInput label="Disabled" disabled />);
    expect(screen.getByLabelText(/disabled/i)).toBeDisabled();
  });

  it("sets readOnly when readOnly", () => {
    render(<FieldInput label="Readonly" readOnly value="fixed" />);
    expect(screen.getByLabelText(/readonly/i)).toHaveAttribute("readonly");
  });

  it("calls onChange with value", () => {
    const handleChange = vi.fn();
    render(<FieldInput label="Input" onChange={handleChange} />);
    fireEvent.change(screen.getByLabelText(/input/i), { target: { value: "test" } });
    expect(handleChange).toHaveBeenCalledWith("test");
  });

  it("calls onBlur", () => {
    const handleBlur = vi.fn();
    render(<FieldInput label="Input" onBlur={handleBlur} />);
    fireEvent.blur(screen.getByLabelText(/input/i));
    expect(handleBlur).toHaveBeenCalledTimes(1);
  });

  it("controlled mode: value prop controls input", () => {
    render(<FieldInput label="Controlled" value="fixed" onChange={vi.fn()} />);
    expect(screen.getByLabelText(/controlled/i)).toHaveValue("fixed");
  });

  it("uncontrolled mode: defaultValue works", () => {
    render(<FieldInput label="Uncontrolled" defaultValue="initial" />);
    expect(screen.getByLabelText(/uncontrolled/i)).toHaveValue("initial");
  });

  it("supports different input types", () => {
    render(<FieldInput label="Email" type="email" />);
    expect(screen.getByLabelText(/email/i)).toHaveAttribute("type", "email");
  });
});
