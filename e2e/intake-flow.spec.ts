import { test, expect } from "@playwright/test";

const STORYBOOK = "http://localhost:6006";
const story = (id: string) => `${STORYBOOK}/iframe.html?id=${id}&viewMode=story`;

test.describe("Next.js pages", () => {
  test("home renders the operations console and links to docs", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /operations console/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /intake queue/i })).toBeVisible();
    await expect(page.getByText("RN Maria Santos").first()).toBeVisible();
    await page.getByRole("link", { name: /documentation/i }).click();
    await expect(page).toHaveURL(/\/docs$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("intake submits through the API and shows the server reference", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "New Intake", exact: true }).click();
    const intake = page.getByRole("region", { name: /new patient intake/i });
    await intake.getByLabel("First Name").fill("Avery");
    await intake.getByLabel("Last Name").fill("Whitfield");
    await intake.getByLabel("Date of Birth").fill("1984-03-12");
    await intake.getByLabel("Medical Record Number").fill("MRN-48213");
    await intake.getByRole("button", { name: "Continue" }).click();
    await intake.getByLabel("Chief Complaint").fill("Chest pain on exertion");
    await intake.getByLabel("Priority").selectOption("urgent");
    await intake.getByLabel("Department").selectOption("cardiology");
    await intake.getByRole("button", { name: "Submit" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByText("I have read and agree to the above terms").click();
    await dialog.getByRole("button", { name: /accept & continue/i }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(/intake accepted/i)).toBeVisible();
    await expect(page.getByText(/registered as INTAKE-/i)).toBeVisible();
    await expect(page.getByText("Avery Whitfield").first()).toBeVisible();
  });

  test("intake surfaces a server validation error", async ({ page }) => {
    await page.route("**/api/intake", (route) =>
      route.fulfill({
        status: 422,
        contentType: "application/json",
        body: JSON.stringify({
          error: "Validation failed",
          issues: [{ path: "mrn", message: "Medical record number rejected by server" }],
        }),
      }),
    );
    await page.goto("/");
    await page.getByRole("button", { name: "New Intake", exact: true }).click();
    const intake = page.getByRole("region", { name: /new patient intake/i });
    await intake.getByLabel("First Name").fill("Avery");
    await intake.getByLabel("Last Name").fill("Whitfield");
    await intake.getByLabel("Date of Birth").fill("1984-03-12");
    await intake.getByLabel("Medical Record Number").fill("MRN-48213");
    await intake.getByRole("button", { name: "Continue" }).click();
    await intake.getByLabel("Chief Complaint").fill("Chest pain on exertion");
    await intake.getByLabel("Priority").selectOption("urgent");
    await intake.getByLabel("Department").selectOption("cardiology");
    await intake.getByRole("button", { name: "Submit" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByText("I have read and agree to the above terms").click();
    await dialog.getByRole("button", { name: /accept & continue/i }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Server rejected intake (422)" })).toBeVisible();
    await expect(page.getByRole("alert").filter({ hasText: "Medical record number rejected by server" })).toBeVisible();
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: /skip to main content/i });
    await expect(skip).toBeFocused();
    await skip.press("Enter");
    await expect(page.locator("#main-content")).toBeVisible();
  });

  test("no horizontal overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    for (const path of ["/", "/docs"]) {
      await page.goto(path);
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(scrollWidth, `${path} overflows`).toBeLessThanOrEqual(innerWidth);
    }
  });
});

test.describe("Page composition console", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(story("page-composition-intake-operations-console--default"));
    await expect(page.getByRole("heading", { name: /operations console/i })).toBeVisible();
  });

  test("renders queue and audit log", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /operations console/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /intake queue/i })).toBeVisible();
    await expect(page.getByRole("table").first()).toBeVisible();
    await expect(page.getByText("RN Maria Santos").first()).toBeVisible();
  });

  test("consent modal: accept records consent", async ({ page }) => {
    await page.getByRole("button", { name: "Review Consent Policy" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByText("I have read and agree to the above terms").click();
    await dialog.getByRole("button", { name: /accept/i }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("Consent Given")).toBeVisible();
  });

  test("consent modal: decline closes without consent", async ({ page }) => {
    await page.getByRole("button", { name: "Review Consent Policy" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /decline/i }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("Consent Declined")).toBeVisible();
    await expect(page.getByText("Consent Given")).toBeHidden();
  });

  test("consent modal: keyboard focus stays inside dialog", async ({ page }) => {
    await page.getByRole("button", { name: "Review Consent Policy" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeFocused();
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    expect(inside).toBe(true);
  });

  test("sortable header works with keyboard", async ({ page }) => {
    const header = page.getByRole("columnheader", { name: /patient/i }).first();
    await header.focus();
    await page.keyboard.press("Enter");
    await expect(header).toHaveAttribute("aria-sort", "ascending");
    await page.keyboard.press("Enter");
    await expect(header).toHaveAttribute("aria-sort", "descending");
  });

  test("row selection shows bulk actions", async ({ page }) => {
    const table = page.getByRole("table").first();
    await table.getByRole("checkbox").nth(1).check();
    await expect(page.getByText("1 selected")).toBeVisible();
    await page.getByRole("button", { name: "Assign", exact: true }).click();
    await expect(page.getByText(/assign applied to 1 records/i)).toBeVisible();
  });

  test("narrow viewport: no page overflow", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.reload();
    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
  });
});

test.describe("Component states", () => {
  test("loading story announces status", async ({ page }) => {
    await page.goto(story("components-datatable--loading"));
    await expect(page.getByRole("status", { name: /loading/i })).toBeVisible();
  });

  test("error story renders error message", async ({ page }) => {
    await page.goto(story("components-datatable--error"));
    await expect(page.getByRole("alert")).toBeVisible();
  });

  test("toast story renders notifications", async ({ page }) => {
    await page.goto(story("components-toast--all-types"));
    await page.getByRole("button", { name: /show info/i }).click();
    await expect(page.getByText("New feature available")).toBeVisible();
  });

  test("intake form is usable at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(story("components-intakeform--default"));
    await expect(page.getByLabel(/first name/i)).toBeVisible();
    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
  });
});
