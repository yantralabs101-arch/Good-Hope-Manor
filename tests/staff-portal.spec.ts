import { expect, test } from "@playwright/test";

test("staff routes are noindex and explain missing Clerk configuration", async ({
  page,
}) => {
  test.skip(
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY),
    "This test covers the unconfigured local-build state.",
  );

  for (const route of ["/staff/", "/staff/login/"]) {
    await page.goto(route);
    await expect(
      page.getByRole("heading", { name: "Staff sign-in is not set up yet" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", {
        name: "View the sample portal preview (not a real login)",
      }),
    ).toHaveAttribute("href", "/staff-preview/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  }
});
