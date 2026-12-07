import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AuditLogViewer, type AuditLogEntry } from "./AuditLogViewer";

const mockEntries: AuditLogEntry[] = [
  {
    id: "1",
    timestamp: "2024-12-05T10:30:00Z",
    actor: { id: "usr_1", name: "Dr. Smith", role: "Physician" },
    action: "created",
    resource: "IntakeForm",
    resourceId: "form_1",
    details: { step: "demographics" },
    ipAddress: "192.168.1.1",
    userAgent: "Mozilla/5.0",
  },
  {
    id: "2",
    timestamp: "2024-12-05T11:00:00Z",
    actor: { id: "usr_2", name: "Nurse Jones", role: "Nurse" },
    action: "review",
    resource: "IntakeForm",
    resourceId: "form_1",
    details: { outcome: "approved" },
    ipAddress: "192.168.1.2",
    userAgent: "Mozilla/5.0",
  },
];

describe("AuditLogViewer", () => {
  it("renders table with entries", () => {
    render(<AuditLogViewer entries={mockEntries} />);
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText(/dr. smith/i)).toBeInTheDocument();
    expect(screen.getByText(/nurse jones/i)).toBeInTheDocument();
  });

  it("renders timestamps deterministically in UTC (SSR/hydration safe)", () => {
    render(<AuditLogViewer entries={mockEntries} />);
    expect(screen.getByText("2024-12-05 10:30:00 UTC")).toBeInTheDocument();
    expect(screen.getByText("2024-12-05 11:00:00 UTC")).toBeInTheDocument();
  });

  it("shows loading state", () => {
    render(<AuditLogViewer entries={[]} loading />);
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("shows error state", () => {
    render(<AuditLogViewer entries={[]} error="Failed to load" />);
    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
  });

  it("shows empty state", () => {
    render(<AuditLogViewer entries={[]} emptyMessage="No entries" />);
    expect(screen.getByText(/no entries/i)).toBeInTheDocument();
  });

  it("sorts columns when header clicked", () => {
    render(<AuditLogViewer entries={mockEntries} />);
    const header = screen.getByRole("columnheader", { name: /actor/i });
    fireEvent.click(header);
    expect(header).toHaveAttribute("aria-sort", "ascending");
  });

  it("filters entries", () => {
    render(<AuditLogViewer entries={mockEntries} />);
    const filterInput = screen.getByPlaceholderText(/search/i);
    fireEvent.change(filterInput, { target: { value: "smith" } });
    expect(screen.getByText(/dr. smith/i)).toBeInTheDocument();
    expect(screen.queryByText(/nurse jones/i)).not.toBeInTheDocument();
  });

  it("paginates entries", () => {
    render(<AuditLogViewer entries={mockEntries} pageSize={1} />);
    expect(screen.getByText(/dr. smith/i)).toBeInTheDocument();
    expect(screen.queryByText(/nurse jones/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(screen.getByText(/nurse jones/i)).toBeInTheDocument();
  });

  it("expands row on click", () => {
    render(<AuditLogViewer entries={mockEntries} />);
    const row = screen.getByRole("row", { name: /dr. smith/i });
    fireEvent.click(row);
    expect(screen.getByText(/demographics/i)).toBeInTheDocument();
  });

  it("calls onPageChange", () => {
    const onPageChange = vi.fn();
    render(<AuditLogViewer entries={mockEntries} pageSize={1} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("calls onFilterChange", () => {
    const onFilterChange = vi.fn();
    render(<AuditLogViewer entries={mockEntries} onFilterChange={onFilterChange} />);
    const filterInput = screen.getByPlaceholderText(/search/i);
    fireEvent.change(filterInput, { target: { value: "test" } });
    expect(onFilterChange).toHaveBeenCalledWith(expect.objectContaining({ search: "test" }));
  });

  it("shows dense mode", () => {
    render(<AuditLogViewer entries={mockEntries} dense />);
    const row = screen.getByRole("row", { name: /dr. smith/i });
    expect(row.querySelector("td")).toHaveStyle({ padding: "var(--spacing-2) var(--spacing-3)" });
  });
});
