import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EscalationBanner, EscalationBannerList } from "./EscalationBanner";

describe("EscalationBanner", () => {
  it("renders message", () => {
    render(<EscalationBanner priority="high" message="Test alert" onDismiss={vi.fn()} onEscalate={vi.fn()} />);
    expect(screen.getByText(/test alert/i)).toBeInTheDocument();
  });

  it("applies priority styling", () => {
    render(<EscalationBanner priority="critical" message="Critical" onDismiss={vi.fn()} onEscalate={vi.fn()} />);
    const banner = screen.getByRole("alert");
    expect(banner).toBeInTheDocument();
  });

  it("role=alert for critical/high", () => {
    render(<EscalationBanner priority="critical" message="Critical" onDismiss={vi.fn()} onEscalate={vi.fn()} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("role=status for low/medium", () => {
    render(<EscalationBanner priority="low" message="Info" onDismiss={vi.fn()} onEscalate={vi.fn()} />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("calls onDismiss when dismiss clicked", () => {
    const onDismiss = vi.fn();
    render(<EscalationBanner priority="medium" message="Test" onDismiss={onDismiss} onEscalate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /dismiss/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("calls onEscalate when escalate clicked", () => {
    const onEscalate = vi.fn();
    render(<EscalationBanner priority="high" message="Test" onDismiss={vi.fn()} onEscalate={onEscalate} />);
    fireEvent.click(screen.getByRole("button", { name: /request review/i }));
    expect(onEscalate).toHaveBeenCalledTimes(1);
  });

  it("hides dismiss button when not dismissible", () => {
    render(
      <EscalationBanner
        priority="critical"
        message="Critical"
        dismissible={false}
        onDismiss={vi.fn()}
        onEscalate={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: /dismiss/i })).not.toBeInTheDocument();
  });

  it("shows priority icon", () => {
    render(<EscalationBanner priority="high" message="Test" onDismiss={vi.fn()} onEscalate={vi.fn()} />);
    expect(screen.getByTestId("priority-icon")).toBeInTheDocument();
  });
});

describe("EscalationBannerList", () => {
  it("renders multiple banners", () => {
    render(
      <EscalationBannerList
        banners={[
          { id: "1", priority: "low", message: "First notice", onDismiss: vi.fn(), onEscalate: vi.fn() },
          { id: "2", priority: "high", message: "Second notice", onDismiss: vi.fn(), onEscalate: vi.fn() },
        ]}
      />,
    );
    expect(screen.getByText(/first notice/i)).toBeInTheDocument();
    expect(screen.getByText(/second notice/i)).toBeInTheDocument();
  });

  it("passes callbacks to each banner", () => {
    const onDismiss = vi.fn();
    const onEscalate = vi.fn();
    render(
      <EscalationBannerList banners={[{ id: "1", priority: "medium", message: "Test", onDismiss, onEscalate }]} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /dismiss/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /request review/i }));
    expect(onEscalate).toHaveBeenCalledTimes(1);
  });
});
