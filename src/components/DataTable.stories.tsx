import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { DataTable } from "./DataTable";

interface RowData {
  id: string;
  name: string;
  status: "active" | "pending" | "inactive";
  role: string;
  lastLogin: string;
  actions: number;
}

const mockData: RowData[] = Array.from({ length: 25 }, (_, i) => ({
  id: `row_${i + 1}`,
  name: `User ${i + 1}`,
  status: ["active", "pending", "inactive"][i % 3] as "active" | "pending" | "inactive",
  role: ["Admin", "Editor", "Viewer"][i % 3],
  lastLogin: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  actions: Math.floor(Math.random() * 100),
}));

const columns = [
  { key: "name", label: "Name", sortable: true, width: "200px" },
  {
    key: "status",
    label: "Status",
    sortable: true,
    width: "120px",
    render: (v: unknown) => {
      const val = String(v);
      return (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--spacing-1)",
            padding: "var(--spacing-1) var(--spacing-2)",
            borderRadius: "var(--radius-full)",
            fontSize: "var(--font-size-caption)",
            fontWeight: 500,
            background:
              val === "active"
                ? "var(--color-semantic-success-bg)"
                : val === "pending"
                  ? "var(--color-semantic-warning-bg)"
                  : "var(--color-surface-secondary)",
            color:
              val === "active"
                ? "var(--color-semantic-success)"
                : val === "pending"
                  ? "var(--color-semantic-warning)"
                  : "var(--color-text-tertiary)",
          }}
        >
          {val}
        </span>
      );
    },
  },
  { key: "role", label: "Role", sortable: true, width: "120px" },
  { key: "lastLogin", label: "Last Login", sortable: true, width: "140px" },
  { key: "actions", label: "Actions", sortable: true, width: "100px", align: "right" as const },
];

const meta: Meta<typeof DataTable<RowData>> = {
  title: "Components/DataTable",
  component: DataTable,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: "Virtualized data table with sorting, filtering, pagination, selection, and expandable rows.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    loading: { control: "boolean" },
    error: { control: "text" },
    pageSize: { control: { type: "number", min: 5, max: 50, step: 5 } },
    selectionMode: { control: "select", options: ["none", "single", "multiple"] },
    dense: { control: "boolean" },
    striped: { control: "boolean" },
    showPagination: { control: "boolean" },
    onPageChange: { action: "pageChanged" },
    onSortChange: { action: "sortChanged" },
    onRowClick: { action: "rowClicked" },
    onSelectionChange: { action: "selectionChanged" },
  },
};

export default meta;
type Story = StoryObj<typeof DataTable<RowData>>;

export const Default: Story = { args: { data: mockData, columns, keyExtractor: (r) => r.id } };

export const WithSelection: Story = {
  args: { data: mockData, columns, keyExtractor: (r) => r.id, selectionMode: "multiple" },
};

export const SingleSelection: Story = {
  args: { data: mockData, columns, keyExtractor: (r) => r.id, selectionMode: "single" },
};

export const Dense: Story = { args: { data: mockData, columns, keyExtractor: (r) => r.id, dense: true, pageSize: 5 } };

export const Striped: Story = { args: { data: mockData, columns, keyExtractor: (r) => r.id, striped: true } };

export const Loading: Story = { args: { data: [], columns, keyExtractor: (r) => r.id, loading: true } };

export const Error: Story = {
  args: { data: [], columns, keyExtractor: (r) => r.id, error: "Failed to load data. Please retry." },
};

export const Empty: Story = {
  args: { data: [], columns, keyExtractor: (r) => r.id, emptyMessage: "No users found matching your criteria." },
};

export const WithRowClick: Story = { args: { data: mockData, columns, keyExtractor: (r) => r.id, onRowClick: fn() } };

export const NarrowViewport: Story = {
  args: { data: mockData, columns, keyExtractor: (r) => r.id, pageSize: 5 },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
