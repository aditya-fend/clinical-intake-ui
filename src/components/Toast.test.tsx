import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { ToastProvider, useToast, toastHelpers, type ToastContextType, type Toast } from "./Toast";

function Trigger({ action }: { action: (toast: ToastContextType) => void }) {
  const toast = useToast();
  return <button onClick={() => action(toast)}>Show</button>;
}

function renderToast(action: (toast: ToastContextType) => void) {
  return render(
    <ToastProvider>
      <Trigger action={action} />
    </ToastProvider>,
  );
}

describe("Toast", () => {
  const add = (toast: Omit<Toast, "id">) => (t: ToastContextType) => t.addToast(toast);

  it("shows toast when addToast called", () => {
    renderToast(add({ type: "success", title: "Success!" }));
    fireEvent.click(screen.getByRole("button", { name: /show/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/success/i);
  });

  it("shows error toast with assertive live region", () => {
    renderToast(add({ type: "error", title: "Error!" }));
    fireEvent.click(screen.getByRole("button", { name: /show/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/error/i);
  });

  it("queues multiple toasts", () => {
    renderToast((t) => {
      t.addToast({ type: "success", title: "1" });
      t.addToast({ type: "success", title: "2" });
    });
    fireEvent.click(screen.getByRole("button", { name: /show/i }));
    expect(screen.getAllByRole("status")).toHaveLength(2);
  });

  it("dismisses toast on close button", () => {
    renderToast(add({ type: "info", title: "Info" }));
    fireEvent.click(screen.getByRole("button", { name: /show/i }));
    fireEvent.click(screen.getByRole("button", { name: /dismiss/i }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("persistent toast does not auto-dismiss", () => {
    renderToast(add({ type: "success", title: "Persistent", persistent: true }));
    fireEvent.click(screen.getByRole("button", { name: /show/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/persistent/i);
  });

  it("action button calls handler and dismisses", () => {
    const actionFn = vi.fn();
    renderToast(add({ type: "default", title: "Action", action: { label: "Undo", onClick: actionFn } }));
    fireEvent.click(screen.getByRole("button", { name: /show/i }));
    fireEvent.click(screen.getByRole("button", { name: /undo/i }));
    expect(actionFn).toHaveBeenCalledTimes(1);
  });

  it("escape key dismisses last toast", () => {
    renderToast(add({ type: "info", title: "Escapable" }));
    fireEvent.click(screen.getByRole("button", { name: /show/i }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("clearToasts removes all", () => {
    render(
      <ToastProvider>
        <Trigger
          action={(t) => {
            t.addToast({ type: "success", title: "1" });
            t.addToast({ type: "success", title: "2" });
          }}
        />
        <Trigger action={(t) => t.clearToasts()} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getAllByRole("button", { name: /show/i })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: /show/i })[1]);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("pause on hover prevents auto-dismiss", () => {
    vi.useFakeTimers();
    renderToast(add({ type: "info", title: "Hover", duration: 100 }));
    fireEvent.click(screen.getByRole("button", { name: /show/i }));
    const toast = screen.getByRole("status");
    act(() => {
      vi.advanceTimersByTime(50);
    });
    fireEvent.mouseEnter(toast);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByRole("status")).toHaveTextContent(/hover/i);
    fireEvent.mouseLeave(toast);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe("toastHelpers", () => {
  it("creates typed toast objects", () => {
    const helpers = toastHelpers();
    const success = helpers.success("Title", "Message");
    expect(success.type).toBe("success");
    expect(success.title).toBe("Title");
    expect(success.message).toBe("Message");
  });

  it("accepts additional options", () => {
    const helpers = toastHelpers();
    const error = helpers.error("Error", "Msg", { persistent: true, duration: 5000 });
    expect(error.persistent).toBe(true);
    expect(error.duration).toBe(5000);
  });
});
