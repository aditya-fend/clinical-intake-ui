"use client";

import { useState, useMemo, useCallback, useEffect, useRef, Fragment } from "react";
import { Button } from "./Button";
import { FieldInput } from "./FieldInput";
import gsap from "gsap";
import { motionEnabled } from "../lib/motion";

export interface Column<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: unknown, row: T, index: number) => React.ReactNode;
  width?: string;
  align?: "left" | "center" | "right";
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (row: T) => string;
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onSortChange?: (key: string, direction: "asc" | "desc") => void;
  onRowClick?: (row: T) => void;
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Set<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  dense?: boolean;
  striped?: boolean;
  showPagination?: boolean;
  /** Key of a row to flash as newly inserted (transform only, no layout shift). */
  highlightKey?: string | null;
}

export function DataTable<T extends Record<string, unknown> | object>({
  data,
  columns,
  keyExtractor,
  loading = false,
  error,
  emptyMessage = "No data available",
  pageSize = 10,
  onPageChange,
  onSortChange,
  onRowClick,
  selectionMode = "none",
  selectedKeys = new Set(),
  onSelectionChange,
  dense = false,
  striped = false,
  showPagination = true,
  highlightKey,
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>(null);
  const [globalFilter, setGlobalFilter] = useState("");

  const tableRef = useRef<HTMLTableElement>(null);

  useEffect(() => {
    if (!highlightKey || !motionEnabled() || !tableRef.current) return;
    const row = tableRef.current.querySelector<HTMLElement>(`tr[data-row-key="${CSS.escape(highlightKey)}"]`);
    if (!row) return;
    const flash = getComputedStyle(document.documentElement).getPropertyValue("--color-brand-primary-light").trim();
    const rgb = flash.match(/[0-9a-f]{2}/gi)?.map((hex) => parseInt(hex, 16));
    if (!rgb || rgb.length < 3) return;
    const previousTransition = row.style.transition;
    row.style.transition = "none";
    gsap.fromTo(
      row,
      { y: -6, backgroundColor: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 1)` },
      {
        y: 0,
        backgroundColor: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`,
        duration: 0.45,
        ease: "power2.out",
        clearProps: "backgroundColor,transform",
        onComplete: () => {
          row.style.transition = previousTransition;
        },
      },
    );
  }, [highlightKey, data]);

  const processedData = useMemo(() => {
    let result = [...data];

    if (globalFilter) {
      const filter = globalFilter.toLowerCase();
      result = result.filter((row) => Object.values(row).some((val) => String(val).toLowerCase().includes(filter)));
    }
    if (sortConfig) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key as keyof T];
        const bVal = b[sortConfig.key as keyof T];
        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, globalFilter, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(processedData.length / pageSize));
  const paginatedData = processedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = useCallback(
    (key: string) => {
      setSortConfig((current) => {
        const newDirection = current?.key === key && current.direction === "asc" ? "desc" : "asc";
        onSortChange?.(key, newDirection);
        return { key, direction: newDirection };
      });
    },
    [onSortChange],
  );

  const handlePageChange = useCallback(
    (page: number) => {
      if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
        onPageChange?.(page);
      }
    },
    [totalPages, onPageChange],
  );

  const handleSelectAll = () => {
    if (selectedKeys.size === paginatedData.length) {
      onSelectionChange?.(new Set());
    } else {
      onSelectionChange?.(new Set(paginatedData.map(keyExtractor)));
    }
  };

  const handleSelectRow = (key: string) => {
    const newSelection = new Set(selectedKeys);
    if (newSelection.has(key)) {
      newSelection.delete(key);
    } else {
      if (selectionMode === "single") {
        newSelection.clear();
      }
      newSelection.add(key);
    }
    onSelectionChange?.(newSelection);
  };

  if (loading) {
    return (
      <div role="status" aria-label="Loading" style={{ padding: "var(--spacing-4)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-3)" }}>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              style={{
                height: dense ? "36px" : "56px",
                background:
                  "linear-gradient(90deg, var(--color-surface-secondary) 25%, var(--color-surface-hover) 50%, var(--color-surface-secondary) 75%)",
                backgroundSize: "200% 100%",
                animation: "shimmer 1.5s infinite",
                borderRadius: "var(--radius-md)",
              }}
            >
              <style>{`
                @keyframes shimmer {
                  0% { background-position: 200% 0; }
                  100% { background-position: -200% 0; }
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
      <div style={{ display: "flex", gap: "var(--spacing-3)", flexWrap: "wrap" }}>
        <FieldInput
          placeholder="Search all columns..."
          value={globalFilter}
          onChange={(v: string) => setGlobalFilter(v)}
          aria-label="Global search"
          style={{ minWidth: "250px", flex: 1 }}
        />
      </div>

      <div
        style={{ overflowX: "auto", border: "1px solid var(--color-border-primary)", borderRadius: "var(--radius-md)" }}
      >
        <table
          ref={tableRef}
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: dense ? "var(--font-size-caption)" : "var(--font-size-body-sm)",
          }}
        >
          <thead>
            <tr
              style={{
                background: "var(--color-surface-secondary)",
                borderBottom: "2px solid var(--color-border-primary)",
              }}
            >
              {selectionMode !== "none" && (
                <th
                  style={{
                    padding: dense ? "var(--spacing-2) var(--spacing-3)" : "var(--spacing-3)",
                    width: "40px",
                    textAlign: "center",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedKeys.size === paginatedData.length && paginatedData.length > 0}
                    ref={(el) => {
                      if (el) el.indeterminate = selectedKeys.size > 0 && selectedKeys.size < paginatedData.length;
                    }}
                    onChange={handleSelectAll}
                    aria-label="Select all rows"
                    style={{ width: "16px", height: "16px", cursor: "pointer" }}
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  style={{
                    padding: dense ? "var(--spacing-2) var(--spacing-3)" : "var(--spacing-3)",
                    textAlign: col.align || "left",
                    fontWeight: 600,
                    color: "var(--color-text-primary)",
                    whiteSpace: "nowrap",
                    width: col.width,
                    cursor: col.sortable ? "pointer" : "default",
                    userSelect: "none",
                  }}
                  onClick={() => col.sortable && handleSort(String(col.key))}
                  tabIndex={col.sortable ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (col.sortable && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      handleSort(String(col.key));
                    }
                  }}
                  aria-sort={
                    sortConfig?.key === String(col.key)
                      ? sortConfig.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-1)" }}>
                    {col.label}
                    {col.sortable && sortConfig?.key === String(col.key) && (
                      <span aria-hidden="true">{sortConfig.direction === "asc" ? "▲" : "▼"}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectionMode !== "none" ? 1 : 0)}
                  style={{ padding: "var(--spacing-8)", textAlign: "center", color: "var(--color-text-tertiary)" }}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => {
                const rowKey = keyExtractor(row);
                const isSelected = selectedKeys.has(rowKey);
                return (
                  <Fragment key={rowKey}>
                    <tr
                      data-row-key={rowKey}
                      style={{
                        background: isSelected
                          ? "var(--color-brand-primary-light)"
                          : striped && rowIndex % 2 === 1
                            ? "var(--color-surface-secondary)"
                            : "transparent",
                        borderBottom:
                          rowIndex < paginatedData.length - 1 ? "1px solid var(--color-border-primary)" : "none",
                        cursor: onRowClick ? "pointer" : "default",
                        transition: "background var(--transition-fast)",
                      }}
                      onClick={() => onRowClick?.(row)}
                      onKeyDown={(e) => {
                        if (onRowClick && (e.key === "Enter" || e.key === " ")) {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }}
                      tabIndex={onRowClick ? 0 : undefined}
                      aria-selected={selectionMode !== "none" ? isSelected : undefined}
                    >
                      {selectionMode !== "none" && (
                        <td
                          style={{
                            padding: dense ? "var(--spacing-2) var(--spacing-3)" : "var(--spacing-3)",
                            textAlign: "center",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectRow(rowKey)}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Select ${String(row[columns[0]?.key as keyof T] ?? rowIndex + 1)}`}
                            style={{ width: "16px", height: "16px", cursor: "pointer" }}
                          />
                        </td>
                      )}
                      {columns.map((col) => (
                        <td
                          key={String(col.key)}
                          style={{
                            padding: dense ? "var(--spacing-2) var(--spacing-3)" : "var(--spacing-3)",
                            textAlign: col.align || "left",
                            color: "var(--color-text-primary)",
                          }}
                        >
                          {col.render
                            ? col.render(row[col.key as keyof T], row, rowIndex)
                            : String(row[col.key as keyof T] ?? "")}
                        </td>
                      ))}
                    </tr>
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showPagination && totalPages > 1 && (
        <nav
          aria-label="Pagination"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "var(--spacing-2)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-2)" }}>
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
          </div>
          <div style={{ fontSize: "var(--font-size-body-sm)", color: "var(--color-text-secondary)" }}>
            Page {currentPage} of {totalPages} · {processedData.length} rows
          </div>
        </nav>
      )}
    </div>
  );
}
