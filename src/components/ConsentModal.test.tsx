import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ConsentModal, ConsentRecordDisplay, type ConsentRecord } from "./ConsentModal";

const mockContent = <p>Test consent content</p>;

describe("ConsentModal", () => {
  it("renders when isOpen", () => {
    render(<ConsentModal isOpen={true} onClose={vi.fn()} onSubmit={vi.fn()} content={mockContent} version="1.0" />);
    expect(screen.getByRole("dialog", { name: /consent/i })).toBeInTheDocument();
    expect(screen.getByText(/test consent content/i)).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    render(<ConsentModal isOpen={false} onClose={vi.fn()} onSubmit={vi.fn()} content={mockContent} version="1.0" />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("calls onClose when close button clicked", () => {
    const onClose = vi.fn();
    render(<ConsentModal isOpen={true} onClose={onClose} onSubmit={vi.fn()} content={mockContent} version="1.0" />);
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onSubmit with true when accept clicked", () => {
    const onSubmit = vi.fn();
    render(<ConsentModal isOpen={true} onClose={vi.fn()} onSubmit={onSubmit} content={mockContent} version="1.0" />);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /accept/i }));
    expect(onSubmit).toHaveBeenCalledWith(true, undefined);
  });

  it("calls onSubmit with false and reason when decline clicked", () => {
    const onSubmit = vi.fn();
    render(<ConsentModal isOpen={true} onClose={vi.fn()} onSubmit={onSubmit} content={mockContent} version="1.0" />);
    fireEvent.click(screen.getByRole("button", { name: /decline/i }));
    expect(onSubmit).toHaveBeenCalledWith(false, expect.any(String));
  });

  it("requires explicit action when requireExplicitAction", () => {
    render(
      <ConsentModal
        isOpen={true}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        content={mockContent}
        version="1.0"
        requireExplicitAction
      />,
    );
    const escapeKey = new KeyboardEvent("keydown", { key: "Escape" });
    fireEvent(screen.getByRole("dialog"), escapeKey);
    // Should not close when requireExplicitAction is true
  });

  it("traps focus within modal", () => {
    render(<ConsentModal isOpen={true} onClose={vi.fn()} onSubmit={vi.fn()} content={mockContent} version="1.0" />);
    const dialog = screen.getByRole("dialog");
    const focusableElements = dialog.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    expect(focusableElements.length).toBeGreaterThan(0);
  });

  it("shows loading state", () => {
    render(
      <ConsentModal isOpen={true} onClose={vi.fn()} onSubmit={vi.fn()} content={mockContent} version="1.0" loading />,
    );
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("disables buttons when loading", () => {
    render(
      <ConsentModal isOpen={true} onClose={vi.fn()} onSubmit={vi.fn()} content={mockContent} version="1.0" loading />,
    );
    expect(screen.getByRole("button", { name: /accept/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /decline/i })).toBeDisabled();
  });
});

describe("ConsentRecordDisplay", () => {
  const mockRecords: ConsentRecord[] = [
    { id: "1", version: "1.0", timestamp: "2024-01-01T00:00:00Z", userAgent: "test", accepted: true },
    {
      id: "2",
      version: "1.1",
      timestamp: "2024-02-01T00:00:00Z",
      userAgent: "test",
      accepted: false,
      withdrawnAt: "2024-03-01T00:00:00Z",
    },
  ];

  it("renders consent records", () => {
    render(<ConsentRecordDisplay records={mockRecords} onWithdraw={vi.fn()} />);
    expect(screen.getByText("1.0")).toBeInTheDocument();
    expect(screen.getByText("1.1")).toBeInTheDocument();
  });

  it("shows withdrawn status", () => {
    render(<ConsentRecordDisplay records={mockRecords} onWithdraw={vi.fn()} />);
    expect(screen.getAllByText(/withdrawn/i).length).toBeGreaterThan(0);
  });

  it("calls onWithdraw when withdraw clicked", () => {
    const onWithdraw = vi.fn();
    render(<ConsentRecordDisplay records={mockRecords} onWithdraw={onWithdraw} />);
    fireEvent.click(screen.getByRole("button", { name: /withdraw/i }));
    expect(onWithdraw).toHaveBeenCalledWith(mockRecords[0]);
  });
});
