import { expect, test } from "@playwright/test";

test("calendar preview supports day, week, month, scheduling, rescheduling, and removal", async ({
  page,
}) => {
  await page.goto("/staff-preview/");
  await expect(
    page.getByText("DEMO PREVIEW — NOT A LOGIN"),
  ).toBeVisible();
  await expect(
    page.getByText("3 example calendar entries and 2 example files"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Day", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Week", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Month", exact: true })).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Calendar schedule" })
      .getByRole("heading", { name: "January 2027" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "month calendar" })
      .getByRole("button", { name: "Select Sunday, December 27, 2026" }),
  ).toHaveText("Dec 27");
  await page.getByRole("button", { name: "Day", exact: true }).click();
  await expect(
    page.getByText("Example: Group calendar planning", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByText("Example: Menu review", { exact: true }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Week", exact: true }).click();
  await page.getByRole("button", { name: "Month", exact: true }).click();

  await page.getByLabel("Preview access as").selectOption("activities");
  await expect(
    page.getByText("Example: Group calendar planning", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByText("Example: Menu review", { exact: true }),
  ).toHaveCount(0);
  await page.getByLabel("Select date").fill("2027-01-16");
  await page.getByRole("button", { name: "Schedule event", exact: true }).click();
  await page.getByLabel("Title (required)").fill("Team huddle");
  await expect(page.getByLabel("Starts (required)")).toHaveValue(
    /^2027-01-16T/,
  );
  await page
    .locator("form")
    .filter({ has: page.getByLabel("Title (required)") })
    .getByRole("button", { name: "Schedule event", exact: true })
    .click();
  const teamEventTitle = page
    .getByText("Example: Team huddle", { exact: true })
    .first();
  await expect(teamEventTitle).toBeVisible();
  await teamEventTitle.click();
  const teamEventCard = teamEventTitle.locator("xpath=ancestor::li[1]");
  await teamEventCard.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Starts (required)").fill("2027-01-18T10:00");
  await page.getByLabel("Ends (required)").fill("2027-01-18T11:00");
  await page
    .locator("form")
    .filter({ has: page.getByLabel("Title (required)") })
    .getByRole("button", { name: "Save changes" })
    .click();
  await expect(page.getByLabel("Select date")).toHaveValue("2027-01-18");
  await expect(teamEventTitle).toBeVisible();
  await page.getByRole("button", { name: "Day", exact: true }).click();
  await expect(teamEventTitle).toBeVisible();

  await page.getByLabel("Preview access as").selectOption("owner");
  await expect(page.locator("main strong").first()).toHaveText("Owner");
  await teamEventTitle.click();
  page.once("dialog", (dialog) => dialog.accept());
  await teamEventCard.getByRole("button", { name: "Remove from calendar" }).click();
  await expect(
    page.getByText("Example: Team huddle", { exact: true }),
  ).toHaveCount(0);

  await page.getByLabel("Preview access as").selectOption("activities");
  await expect(
    page.getByText("Example: Team huddle", { exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await page.getByRole("button", { name: "Month", exact: true }).click();
  await expect(
    page.getByText("Example: Group calendar planning", { exact: true }).first(),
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
