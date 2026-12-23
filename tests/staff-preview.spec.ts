import { expect, test } from "@playwright/test";

test("demo preview filters by department and keeps changes in preview state", async ({
  page,
}) => {
  await page.goto("/staff-preview/");
  await expect(
    page.getByText("DEMO PREVIEW — NOT A LOGIN"),
  ).toBeVisible();
  await expect(
    page.getByText("3 example calendar entries and 2 example files"),
  ).toBeVisible();

  await page.getByLabel("Preview access as").selectOption("activities");
  await expect(
    page.getByText("1 example calendar entries and 0 example files"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await page.getByLabel("Event name").fill("Team huddle");
  await page.getByRole("button", { name: "Add preview event" }).click();
  await expect(
    page.getByRole("heading", { name: "Example: Team huddle" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Documents and images" }).click();
  await page.getByLabel("File title").fill("Staff guide");
  await page.getByLabel("PDF or image file").setInputFiles({
    name: "guide.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\nPreview-only file"),
  });
  await page.getByRole("button", { name: "Add preview file" }).click();
  await expect(
    page.getByRole("heading", { name: "Example: Staff guide" }),
  ).toBeVisible();
  await expect(
    page.getByText("Selected locally for this preview only; not uploaded."),
  ).toBeVisible();
});

test("staff posts await owner review and can be published publicly", async ({
  page,
}) => {
  await page.goto("/staff-preview/");
  await page.getByLabel("Preview access as").selectOption("activities");
  await expect(page.locator("main strong").first()).toHaveText("Activities team");
  await page
    .getByRole("button", { name: "Posts and notices", exact: true })
    .click();
  await page.getByLabel("Preview post text").fill("Example post for approval");
  await page.getByRole("button", { name: "Submit preview post" }).click();
  const demoPost = page
    .locator("article")
    .filter({ hasText: "Example post for approval" });
  await expect(demoPost.getByText("Waiting for review")).toBeVisible();

  await page.getByLabel("Preview access as").selectOption("owner");
  await expect(demoPost).toBeVisible();
  await page
    .getByRole("button", { name: "Public feed preview", exact: true })
    .click();
  await expect(
    page.getByText("Example post for approval"),
  ).toHaveCount(0);

  await page
    .getByRole("button", { name: "Posts and notices", exact: true })
    .click();
  await demoPost.getByRole("button", { name: "Approve for public" }).click();
  await expect(demoPost.getByText("Published publicly")).toBeVisible();

  await page
    .getByRole("button", { name: "Public feed preview", exact: true })
    .click();
  await expect(
    page.getByText("Example post for approval"),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Open the live Community Updates page" }),
  ).toHaveAttribute("href", "/updates/");
  await page.getByLabel("Preview access as").selectOption("kitchen");
  await expect(page.getByText("Example post for approval")).toBeVisible();
  await page.getByRole("button", { name: "Posts and notices", exact: true }).click();
  await expect(demoPost).toHaveCount(0);
});
