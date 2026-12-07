import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const STORYBOOK = "http://localhost:6006";
const story = (id: string) => `${STORYBOOK}/iframe.html?id=${id}&viewMode=story`;

const stories = [
  "page-composition-intake-operations-console--default",
  "page-composition-intake-operations-console--narrow-viewport",
  "components-consentmodal--default",
  "components-intakeform--default",
  "components-datatable--default",
  "components-datatable--dense",
  "components-datatable--error",
  "components-toast--all-types",
  "components-auditlogviewer--default",
  "components-escalationbanner--all-priorities",
];

const serious = <T extends { impact?: string | null }>(violations: T[]) =>
  violations.filter((v) => v.impact === "serious" || v.impact === "critical");

test.describe("Accessibility - pages", () => {
  for (const path of ["/", "/docs"]) {
    test(`${path} has no serious/critical violations`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).analyze();
      expect(
        serious(results.violations),
        JSON.stringify(serious(results.violations).map((v: { id: string }) => v.id)),
      ).toEqual([]);
    });
  }
});

test.describe("Accessibility - key stories", () => {
  for (const id of stories) {
    test(`${id} has no serious/critical violations`, async ({ page }) => {
      await page.goto(story(id));
      await page.waitForSelector("#storybook-root > *", { state: "visible", timeout: 15000 });
      const results = await new AxeBuilder({ page }).analyze();
      expect(
        serious(results.violations),
        JSON.stringify(serious(results.violations).map((v: { id: string }) => v.id)),
      ).toEqual([]);
    });
  }
});
