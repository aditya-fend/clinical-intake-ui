import type { Preview } from "@storybook/react";
import React, { useEffect } from "react";
import "@/tokens/theme.css";
import { ToastProvider } from "@/components/Toast";

/** Applies the toolbar theme to the preview and keeps the canvas surface on tokens. */
function ThemeFrame({ theme, children }: { theme: "light" | "dark"; children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "var(--spacing-4)",
        background: "var(--color-background-primary)",
        color: "var(--color-text-primary)",
      }}
    >
      {children}
    </div>
  );
}

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      config: {
        rules: [
          { id: "color-contrast", enabled: true },
          { id: "label", enabled: true },
          { id: "aria-required-attr", enabled: true },
          { id: "aria-valid-attr-value", enabled: true },
        ],
      },
    },
  },
  decorators: [
    (Story, context) => (
      <ThemeFrame theme={context.globals.theme === "dark" ? "dark" : "light"}>
        <ToastProvider>
          <Story />
        </ToastProvider>
      </ThemeFrame>
    ),
  ],
  initialGlobals: {
    theme: "light",
  },
  globalTypes: {
    theme: {
      description: "Global theme for components",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: ["light", "dark"],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
