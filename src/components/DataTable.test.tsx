import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DataTable } from "./DataTable";

interface RowData {
  id: string;
  name: string;
  status: string;
  value: number;
}

const mockData: RowData[] = [
  { id: "1", name: "Item A", status: "active", value: 100 },
  { id: "2", name: "Item B", status: "pending", value: 200 },
  { id: "3", name: "Item C", status: "inactive", value: 300 },
];

const columns = [
  { key: "name", label: "Name", sortable: true },
  { key: "status", label: "Status", sortable: true },
  { key: "value", label: "Value", sortable: true, align: "right" as const },
];

describe("DataTable", () => {
  it("renders table with data", () => {
    render(<DataTable data={mockData} columns={columns} keyExtractor={(r) => r.id} />);
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText(/item a/i)).toBeInTheDocument();
    expect(screen.getByText(/item b/i)).toBeInTheDocument();
  });

  it("shows loading state", () => {
    render(<DataTable data={[] as RowData[]} columns={columns} keyExtractor={(r) => r.id} loading />);
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("shows error state", () => {
    render(<DataTable data={[] as RowData[]} columns={columns} keyExtractor={(r) => r.id} error="Error" />);
    expect(screen.getByText(/error/i)).toBeInTheDocument();
  });

  it("shows empty state", () => {
    render(<DataTable data={[] as RowData[]} columns={columns} keyExtractor={(r) => r.id} emptyMessage="No data" />);
    expect(screen.getByText(/no data/i)).toBeInTheDocument();
  });

  it("sorts on column click", () => {
    render(<DataTable data={mockData} columns={columns} keyExtractor={(r) => r.id} />);
    const header = screen.getByRole("columnheader", { name: /name/i });
    fireEvent.click(header);
    expect(header).toHaveAttribute("aria-sort", "ascending");
  });

  it("handles row click", () => {
    const onRowClick = vi.fn();
    render(<DataTable data={mockData} columns={columns} keyExtractor={(r) => r.id} onRowClick={onRowClick} />);
    fireEvent.click(screen.getByRole("row", { name: /item a/i }));
    expect(onRowClick).toHaveBeenCalledWith(mockData[0]);
  });

  it("handles selection", () => {
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        data={mockData}
        columns={columns}
        keyExtractor={(r) => r.id}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: /select item a/i }));
    expect(onSelectionChange).toHaveBeenCalledWith(new Set(["1"]));
  });

  it("calls onPageChange", () => {
    const onPageChange = vi.fn();
    render(
      <DataTable
        data={mockData}
        columns={columns}
        keyExtractor={(r) => r.id}
        pageSize={2}
        onPageChange={onPageChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("renders dense mode", () => {
    render(<DataTable data={mockData} columns={columns} keyExtractor={(r) => r.id} dense />);
    const cell = screen.getByRole("row", { name: /item a/i }).querySelector("td")!;
    expect(cell).toHaveStyle({ padding: "var(--spacing-2) var(--spacing-3)" });
  });

  it("renders striped rows", () => {
    render(<DataTable data={mockData} columns={columns} keyExtractor={(r) => r.id} striped />);
    expect(screen.getByRole("row", { name: /item b/i })).toHaveStyle({ background: "var(--color-surface-secondary)" });
  });

  it("calls onSortChange", () => {
    const onSortChange = vi.fn();
    render(<DataTable data={mockData} columns={columns} keyExtractor={(r) => r.id} onSortChange={onSortChange} />);
    fireEvent.click(screen.getByRole("columnheader", { name: /status/i }));
    expect(onSortChange).toHaveBeenCalledWith("status", "asc");
  });
});
