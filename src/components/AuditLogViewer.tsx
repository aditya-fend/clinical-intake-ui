"use client";

import { useState, useMemo, Fragment } from "react";
import { Button } from "./Button";
import { FieldSelect } from "./FieldSelect";
import { FieldInput } from "./FieldInput";
import { formatTimestamp } from "@/lib/format";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: {
    id: string;
    name: string;
    role: string;
  };
  action: string;
  resource: string;
  resourceId: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

export interface AuditLogViewerProps {
  entries: AuditLogEntry[];
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onFilterChange?: (filters: AuditLogFilters) => void;
  dense?: boolean;
}

export interface AuditLogFilters {
  actor?: string;
  action?: string;
  resource?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

const defaultPageSize = 10;

export function AuditLogViewer({
  entries,
  loading = false,
  error,
  emptyMessage = "No audit log entries found",
  pageSize = defaultPageSize,
  onPageChange,
  onFilterChange,
  dense = false,
}: AuditLogViewerProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<AuditLogFilters>({});
  const [sortConfig, setSortConfig] = useState<{ key: keyof AuditLogEntry; direction: "asc" | "desc" } | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    let result = [...entries];

    if (filters.actor) {
      result = result.filter(
        (e) =>
          e.actor.name.toLowerCase().includes(filters.actor!.toLowerCase()) ||
          e.actor.id.toLowerCase().includes(filters.actor!.toLowerCase()),
      );
    }
    if (filters.action) {
      result = result.filter((e) => e.action.toLowerCase().includes(filters.action!.toLowerCase()));
    }
    if (filters.resource) {
      result = result.filter((e) => e.resource.toLowerCase().includes(filters.resource!.toLowerCase()));
    }
    if (filters.dateFrom) {
      result = result.filter((e) => new Date(e.timestamp) >= new Date(filters.dateFrom!));
    }
    if (filters.dateTo) {
      result = result.filter((e) => new Date(e.timestamp) <= new Date(filters.dateTo!));
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(
        (e) =>
          e.actor.name.toLowerCase().includes(search) ||
          e.action.toLowerCase().includes(search) ||
          e.resource.toLowerCase().includes(search) ||
          e.resourceId.toLowerCase().includes(search) ||
          JSON.stringify(e.details).toLowerCase().includes(search),
      );
    }

    if (sortConfig) {
      result.sort((a, b) => {
        let aVal: unknown = a[sortConfig.key];
        let bVal: unknown = b[sortConfig.key];

        if (sortConfig.key === "actor" && typeof aVal === "object" && aVal !== null && "name" in aVal) {
          aVal = (aVal as { name: string }).name;
          bVal = (bVal as { name: string }).name;
        }

        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return sortConfig.direction === "asc" ? -1 : 1;
        if (bVal == null) return sortConfig.direction === "asc" ? 1 : -1;

        if (typeof aVal === "string" && typeof bVal === "string") {
          return sortConfig.direction === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
        }
        return 0;
      });
    }

    return result;
  }, [entries, filters, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));
  const paginatedEntries = filteredEntries.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (key: keyof AuditLogEntry) => {
    setSortConfig((current) => ({
      key,
      direction: current?.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleFilterChange = (newFilters: Partial<AuditLogFilters>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    setCurrentPage(1);
    onFilterChange?.(updated);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      onPageChange?.(page);
    }
  };

  const handleRowExpand = (id: string) => {
    setExpandedRow((prev) => (prev === id ? null : id));
  };

  const columns: Array<{ key: keyof AuditLogEntry; label: string; sortable: boolean; width?: string }> = [
    { key: "timestamp", label: "Timestamp", sortable: true, width: "160px" },
    { key: "actor", label: "Actor", sortable: true, width: "180px" },
    { key: "action", label: "Action", sortable: true, width: "140px" },
    { key: "resource", label: "Resource", sortable: true, width: "140px" },
    { key: "resourceId", label: "Resource ID", sortable: true },
  ];

  const cellPadding = dense ? "var(--spacing-2) var(--spacing-3)" : "var(--spacing-3)";

  if (loading) {
    return (
      <div role="status" aria-label="Loading" style={{ padding: "var(--spacing-4)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-3)" }}>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              style={{
                height: "56px",
                background:
                  "linear-gradient(90deg, var(--color-surface-secondary) 25%, var(--color-surface-hover) 50%, var(--color-surface-secondary) 75%)",
                backgroundSize: "200% 100%",
                animation: "shimmer 1.5s infinite",
                borderRadius: "var(--radius-md)",
              }}
            >
              <style>{`
                @keyframes shimmer {
                  0% {
                    background-position: 200% 0;
                  }
                  100% {
                    background-position: -200% 0;
                  }
                }
              `}</style>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        style={{
          padding: "var(--spacing-4)",
          background: "var(--color-semantic-error-bg)",
          border: "1px solid var(--color-semantic-error)",
          borderRadius: "var(--radius-md)",
          color: "var(--color-semantic-error)",
        }}
      >
        <p style={{ margin: 0 }}>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--spacing-3)", alignItems: "flex-end" }}>
        <FieldInput
          placeholder="Search..."
          value={filters.search || ""}
          onChange={(v: string) => handleFilterChange({ search: v })}
          aria-label="Search audit log"
          style={{ minWidth: "200px", flex: 1 }}
        />
        <FieldSelect
          placeholder="All actions"
          options={[
            { value: "", label: "All actions" },
            ...Array.from(new Set(entries.map((e) => e.action))).map((a) => ({ value: a, label: a })),
          ]}
          value={filters.action || ""}
          onChange={(v: string) => handleFilterChange({ action: v || undefined })}
          aria-label="Filter by action"
        />
        <FieldSelect
          placeholder="All resources"
          options={[
            { value: "", label: "All resources" },
            ...Array.from(new Set(entries.map((e) => e.resource))).map((r) => ({ value: r, label: r })),
          ]}
          value={filters.resource || ""}
          onChange={(v: string) => handleFilterChange({ resource: v || undefined })}
          aria-label="Filter by resource"
        />
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--spacing-2)" }}>
          <FieldInput
            type="date"
            placeholder="From"
            value={filters.dateFrom || ""}
            onChange={(v: string) => handleFilterChange({ dateFrom: v || undefined })}
            aria-label="Filter from date"
            style={{ width: "160px" }}
          />
          <FieldInput
            type="date"
            placeholder="To"
            value={filters.dateTo || ""}
            onChange={(v: string) => handleFilterChange({ dateTo: v || undefined })}
            aria-label="Filter to date"
            style={{ width: "160px" }}
          />
        </div>
      </div>

      <div
        style={{ overflowX: "auto", border: "1px solid var(--color-border-primary)", borderRadius: "var(--radius-md)" }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--font-size-body-sm)" }}>
          <thead>
            <tr
              style={{
                background: "var(--color-surface-secondary)",
                borderBottom: "2px solid var(--color-border-primary)",
              }}
            >
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    padding: cellPadding,
                    textAlign: "left",
                    fontWeight: 600,
                    color: "var(--color-text-primary)",
                    whiteSpace: "nowrap",
                    width: col.width,
                    cursor: col.sortable ? "pointer" : "default",
                    userSelect: "none",
                  }}
                  onClick={() => col.sortable && handleSort(col.key)}
                  aria-sort={
                    sortConfig?.key === col.key
                      ? sortConfig.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-1)" }}>
                    {col.label}
                    {col.sortable && sortConfig?.key === col.key && (
                      <span aria-hidden="true">{sortConfig.direction === "asc" ? "▲" : "▼"}</span>
                    )}
                  </div>
                </th>
              ))}
              <th style={{ padding: cellPadding, textAlign: "left", fontWeight: 600, width: "40px" }}>
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedEntries.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  style={{ padding: "var(--spacing-8)", textAlign: "center", color: "var(--color-text-tertiary)" }}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedEntries.map((entry) => (
                <Fragment key={entry.id}>
                  <tr
                    style={{
                      borderBottom: "1px solid var(--color-border-primary)",
                      cursor: "pointer",
                      transition: "background var(--transition-fast)",
                    }}
                    onClick={() => handleRowExpand(entry.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleRowExpand(entry.id);
                      }
                    }}
                    tabIndex={0}
                  >
                    <td
                      style={{
                        padding: cellPadding,
                        whiteSpace: "nowrap",
                        fontFamily: "monospace",
                        fontSize: "var(--font-size-caption)",
                      }}
                    >
                      {formatTimestamp(entry.timestamp)}
                    </td>
                    <td style={{ padding: cellPadding }}>
                      <div style={{ fontWeight: 500 }}>{entry.actor.name}</div>
                      <div style={{ fontSize: "var(--font-size-caption)", color: "var(--color-text-tertiary)" }}>
                        {entry.actor.role} · {entry.actor.id}
                      </div>
                    </td>
                    <td style={{ padding: cellPadding }}>
                      <span
                        style={{
                          display: "inline-flex",
                          padding: "var(--spacing-1) var(--spacing-2)",
                          borderRadius: "var(--radius-full)",
                          fontSize: "var(--font-size-caption)",
                          fontWeight: 500,
                          background: "var(--color-background-tertiary)",
                          color: "var(--color-text-secondary)",
                        }}
                      >
                        {entry.action}
                      </span>
                    </td>
                    <td style={{ padding: cellPadding }}>
                      <span style={{ fontWeight: 500 }}>{entry.resource}</span>
                    </td>
                    <td
                      style={{
                        padding: cellPadding,
                        fontFamily: "monospace",
                        fontSize: "var(--font-size-caption)",
                      }}
                    >
                      {entry.resourceId}
                    </td>
                    <td style={{ padding: cellPadding, textAlign: "center" }}>
                      <button
                        type="button"
                        aria-expanded={expandedRow === entry.id}
                        aria-label={`Toggle details for ${entry.resourceId}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRowExpand(entry.id);
                        }}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "none",
                          border: "none",
                          padding: 0,
                          cursor: "pointer",
                          minWidth: 24,
                          minHeight: 24,
                        }}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="var(--color-text-tertiary)"
                          strokeWidth="2"
                          style={{
                            transition: "transform var(--transition-fast)",
                            transform: expandedRow === entry.id ? "rotate(180deg)" : "rotate(0deg)",
                          }}
                          aria-hidden="true"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                  {expandedRow === entry.id && (
                    <tr>
                      <td colSpan={columns.length + 1} style={{ padding: 0, borderTop: "none" }}>
                        <div
                          style={{
                            padding: "var(--spacing-4)",
                            background: "var(--color-surface-secondary)",
                            borderTop: "1px solid var(--color-border-primary)",
                          }}
                        >
                          <dl
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                              gap: "var(--spacing-4)",
                              margin: 0,
                            }}
                          >
                            <div>
                              <dt
                                style={{
                                  fontSize: "var(--font-size-caption)",
                                  color: "var(--color-text-tertiary)",
                                  textTransform: "uppercase",
                                  marginBottom: "var(--spacing-1)",
                                }}
                              >
                                Actor ID
                              </dt>
                              <dd
                                style={{
                                  fontFamily: "monospace",
                                  fontSize: "var(--font-size-body-sm)",
                                }}
                              >
                                {entry.actor.id}
                              </dd>
                            </div>
                            <div>
                              <dt
                                style={{
                                  fontSize: "var(--font-size-caption)",
                                  color: "var(--color-text-tertiary)",
                                  textTransform: "uppercase",
                                  marginBottom: "var(--spacing-1)",
                                }}
                              >
                                Action
                              </dt>
                              <dd style={{ fontWeight: 500 }}>{entry.action}</dd>
                            </div>
                            <div>
                              <dt
                                style={{
                                  fontSize: "var(--font-size-caption)",
                                  color: "var(--color-text-tertiary)",
                                  textTransform: "uppercase",
                                  marginBottom: "var(--spacing-1)",
                                }}
                              >
                                Resource
                              </dt>
                              <dd>{entry.resource}</dd>
                            </div>
                            <div>
                              <dt
                                style={{
                                  fontSize: "var(--font-size-caption)",
                                  color: "var(--color-text-tertiary)",
                                  textTransform: "uppercase",
                                  marginBottom: "var(--spacing-1)",
                                }}
                              >
                                Resource ID
                              </dt>
                              <dd
                                style={{
                                  fontFamily: "monospace",
                                  fontSize: "var(--font-size-body-sm)",
                                }}
                              >
                                {entry.resourceId}
                              </dd>
                            </div>
                            {entry.ipAddress && (
                              <div>
                                <dt
                                  style={{
                                    fontSize: "var(--font-size-caption)",
                                    color: "var(--color-text-tertiary)",
                                    textTransform: "uppercase",
                                    marginBottom: "var(--spacing-1)",
                                  }}
                                >
                                  IP Address
                                </dt>
                                <dd
                                  style={{
                                    fontFamily: "monospace",
                                    fontSize: "var(--font-size-body-sm)",
                                  }}
                                >
                                  {entry.ipAddress}
                                </dd>
                              </div>
                            )}
                            {entry.userAgent && (
                              <div>
                                <dt
                                  style={{
                                    fontSize: "var(--font-size-caption)",
                                    color: "var(--color-text-tertiary)",
                                    textTransform: "uppercase",
                                    marginBottom: "var(--spacing-1)",
                                  }}
                                >
                                  User Agent
                                </dt>
                                <dd
                                  style={{
                                    fontFamily: "monospace",
                                    fontSize: "var(--font-size-caption)",
                                    maxWidth: "100%",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {entry.userAgent}
                                </dd>
                              </div>
                            )}
                          </dl>
                          {entry.details && Object.keys(entry.details).length > 0 && (
                            <details style={{ marginTop: "var(--spacing-4)" }}>
                              <summary
                                style={{
                                  cursor: "pointer",
                                  fontWeight: 500,
                                  color: "var(--color-text-secondary)",
                                }}
                              >
                                Additional Details
                              </summary>
                              <pre
                                style={{
                                  marginTop: "var(--spacing-2)",
                                  padding: cellPadding,
                                  background: "var(--color-background-tertiary)",
                                  borderRadius: "var(--radius-md)",
                                  overflow: "auto",
                                  fontSize: "var(--font-size-caption)",
                                  fontFamily: "monospace",
                                }}
                              >
                                {JSON.stringify(entry.details, null, 2)}
                              </pre>
                            </details>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "var(--spacing-2)" }}
        >
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            Previous
          </Button>
          <span style={{ display: "flex", alignItems: "center", gap: "var(--spacing-1)" }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || (p >= currentPage - 1 && p <= currentPage + 1))
              .map((p, i, arr) => (
                <Fragment key={p}>
                  {i > 0 && arr[i - 1] !== p - 1 && <span style={{ color: "var(--color-text-tertiary)" }}>…</span>}
                  <Button
                    variant={p === currentPage ? "primary" : "ghost"}
                    size="sm"
                    onClick={() => handlePageChange(p)}
                    aria-label={`Page ${p}`}
                    aria-current={p === currentPage ? "page" : undefined}
                  >
                    {p}
                  </Button>
                </Fragment>
              ))}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            Next
          </Button>
          <span
            style={{
              marginLeft: "var(--spacing-4)",
              fontSize: "var(--font-size-body-sm)",
              color: "var(--color-text-secondary)",
            }}
          >
            Page {currentPage} of {totalPages} · {filteredEntries.length} entries
          </span>
        </nav>
      )}
    </div>
  );
}
