import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FieldCheckbox } from "./FieldCheckbox";

describe("FieldCheckbox", () => {
  it("renders label and checkbox", () => {
    render(<FieldCheckbox label="I agree" />);
    expect(screen.getByRole("checkbox", { name: /i agree/i })).toBeInTheDocument();
  });

  it("checks when defaultChecked", () => {
    render(<FieldCheckbox label="Agree" defaultChecked />);
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("associates error", () => {
    render(<FieldCheckbox label="Agree" error="Required" required />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toHaveAttribute("aria-invalid", "true");
  });

  it("associates hint", () => {
    render(<FieldCheckbox label="Agree" hint="Optional" />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toHaveAttribute("aria-describedby", expect.stringContaining("hint"));
  });

  it("marks required", () => {
    render(<FieldCheckbox label="Agree" required />);
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-required", "true");
  });

  it("disables checkbox", () => {
    render(<FieldCheckbox label="Agree" disabled />);
    expect(screen.getByRole("checkbox")).toBeDisabled();
  });

  it("readOnly prevents change", () => {
    const handleChange = vi.fn();
    render(<FieldCheckbox label="Agree" readOnly defaultChecked onChange={handleChange} />);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(handleChange).not.toHaveBeenCalled();
  });

  it("shows indeterminate state", () => {
    render(<FieldCheckbox label="Partial" indeterminate />);
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "mixed");
  });

  it("calls onChange with checked state", () => {
    const handleChange = vi.fn();
    render(<FieldCheckbox label="Agree" onChange={handleChange} />);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(handleChange).toHaveBeenCalledWith(true);
  });

  it("controlled mode with checked prop", () => {
    render(<FieldCheckbox label="Agree" checked={true} onChange={vi.fn()} />);
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("uncontrolled mode with defaultChecked", () => {
    render(<FieldCheckbox label="Agree" defaultChecked />);
    expect(screen.getByRole("checkbox")).toBeChecked();
  });
});
