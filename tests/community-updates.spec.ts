import { expect, test } from "@playwright/test";

test("public updates render published feed entries", async ({ page }) => {
  await page.route("**/api/public/posts/post-image/image", (route) =>
    route.fulfill({
      body: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=",
        "base64",
      ),
      contentType: "image/png",
    }),
  );
  await page.route("**/api/public/posts", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        posts: [
          {
            id: "public-sample",
            body: "A sample public community update.",
            imageAltText: "A sample notice image.",
            imageUrl: "/api/public/posts/post-image/image",
            createdAt: "2026-12-23T12:00:00.000Z",
          },
        ],
      }),
    }),
  );
  await page.goto("/updates/");

  await expect(
    page.getByRole("heading", { name: "Community Updates" }),
  ).toBeVisible();
  await expect(page.getByText("A sample public community update.")).toBeVisible();
  await expect(page.getByRole("img", { name: "A sample notice image." })).toBeVisible();
});

test("public updates show an empty state when no posts are published", async ({
  page,
}) => {
  await page.route("**/api/public/posts", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ posts: [] }),
    }),
  );
  await page.goto("/updates/");
  await expect(
    page.getByText("No community updates have been published yet."),
  ).toBeVisible();
});

test("public updates explain when the feed is unavailable", async ({ page }) => {
  await page.route("**/api/public/posts", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page.goto("/updates/");
  await expect(
    page.getByText("Updates could not be loaded (503)."),
  ).toBeVisible();
});
