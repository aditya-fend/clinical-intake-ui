import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ReviewStateIndicator, ReviewStateBadge } from "./ReviewStateIndicator";

describe("ReviewStateIndicator", () => {
  const states = ["pending", "review", "approved", "escalated", "rejected"] as const;

  it.each(states)("renders %s state", (state) => {
    render(<ReviewStateIndicator state={state} />);
    expect(screen.getByText(new RegExp(state, "i"))).toBeInTheDocument();
  });

  it("applies size classes", () => {
    render(<ReviewStateIndicator state="approved" size="lg" />);
    expect(screen.getByLabelText(/approved/i)).toHaveStyle({ fontSize: "var(--font-size-body)" });
  });

  it("shows loading skeleton", () => {
    render(<ReviewStateIndicator state="pending" loading />);
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("hides label when showLabel=false", () => {
    render(<ReviewStateIndicator state="approved" showLabel={false} />);
    expect(screen.queryByText(/approved/i)).not.toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const onClick = vi.fn();
    render(<ReviewStateIndicator state="pending" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("adds role=button when onClick provided", () => {
    render(<ReviewStateIndicator state="pending" onClick={vi.fn()} />);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("does not add role=button when no onClick", () => {
    render(<ReviewStateIndicator state="pending" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("passes aria-label when provided", () => {
    render(<ReviewStateIndicator state="pending" aria-label="Custom label" />);
    expect(screen.getByLabelText(/custom label/i)).toBeInTheDocument();
  });
});

describe("ReviewStateBadge", () => {
  it("renders state with count", () => {
    render(<ReviewStateBadge state="review" count={5} />);
    expect(screen.getByLabelText(/in review, 5 items/i)).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("applies size", () => {
    render(<ReviewStateBadge state="pending" size="sm" count={1} />);
    expect(screen.getByLabelText(/pending/i)).toHaveStyle({ fontSize: "var(--font-size-caption)" });
  });

  it("shows zero count", () => {
    render(<ReviewStateBadge state="approved" count={0} />);
    expect(screen.getByLabelText(/approved, 0 items/i)).toBeInTheDocument();
  });
});
