import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FieldSelect, type SelectOption } from "./FieldSelect";

const options: SelectOption[] = [
  { value: "a", label: "Option A" },
  { value: "b", label: "Option B", disabled: true },
];

describe("FieldSelect", () => {
  it("renders label and select", () => {
    render(<FieldSelect label="Choose" placeholder="Select..." options={options} />);
    expect(screen.getByLabelText(/choose/i)).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /option a/i })).toBeInTheDocument();
  });

  it("disables option", () => {
    render(<FieldSelect label="Choose" options={options} />);
    expect(screen.getByRole("option", { name: /option b/i })).toBeDisabled();
  });

  it("associates error", () => {
    render(<FieldSelect label="Choose" error="Required" options={options} />);
    const select = screen.getByLabelText(/choose/i);
    expect(select).toHaveAttribute("aria-invalid", "true");
  });

  it("associates hint", () => {
    render(<FieldSelect label="Choose" hint="Pick one" options={options} />);
    const select = screen.getByLabelText(/choose/i);
    expect(select).toHaveAttribute("aria-describedby", expect.stringContaining("hint"));
  });

  it("marks required", () => {
    render(<FieldSelect label="Choose" required options={options} />);
    expect(screen.getByLabelText(/choose/i)).toHaveAttribute("aria-required", "true");
  });

  it("disables select", () => {
    render(<FieldSelect label="Choose" disabled options={options} />);
    expect(screen.getByLabelText(/choose/i)).toBeDisabled();
  });

  it("supports multiple", () => {
    render(<FieldSelect label="Choose" multiple options={options} />);
    expect(screen.getByLabelText(/choose/i)).toHaveAttribute("multiple");
  });

  it("calls onChange with selected value", () => {
    const handleChange = vi.fn();
    render(<FieldSelect label="Choose" options={options} onChange={handleChange} />);
    fireEvent.change(screen.getByLabelText(/choose/i), { target: { value: "a" } });
    expect(handleChange).toHaveBeenCalledWith("a");
  });

  it("controlled mode", () => {
    render(<FieldSelect label="Choose" value="a" options={options} onChange={vi.fn()} />);
    expect(screen.getByLabelText(/choose/i)).toHaveValue("a");
  });

  it("uncontrolled mode with defaultValue", () => {
    render(<FieldSelect label="Choose" defaultValue="b" options={options} />);
    expect(screen.getByLabelText(/choose/i)).toHaveValue("b");
  });
});
