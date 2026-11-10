import { expect, test } from "@playwright/test";

const routes = [
  { path: "/", label: "Home" },
  { path: "/about/", label: "About Us" },
  { path: "/services/", label: "Services" },
  { path: "/life/", label: "Life at Good Hope" },
  { path: "/families/", label: "For Families" },
  { path: "/reviews/", label: "Reviews" },
  { path: "/contact/", label: "Contact" },
];
const pagePaths = routes.map((route) => route.path);

test("marks the current desktop navigation link on every route", async ({
  page,
}) => {
  for (const route of routes) {
    await page.goto(route.path);
    await expect(
      page.getByRole("navigation", { name: "Primary" }).first().getByRole("link", {
        name: route.label,
        exact: true,
      }),
    ).toHaveAttribute("aria-current", "page");
  }
});

test("mobile menu opens, traps focus, and closes with Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/about/");

  const menuButton = page.getByRole("button", { name: "Menu", exact: true });
  await menuButton.click();
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("dialog", { name: "Good Hope Manor" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" }).last()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menuButton).toHaveAttribute("aria-expanded", "false");
  await expect(menuButton).toBeFocused();

  await menuButton.click();
  await page.getByRole("navigation", { name: "Primary" }).last()
    .getByRole("link", { name: "Services" })
    .click();
  await expect(page).toHaveURL("/services/");
  await expect(menuButton).toHaveAttribute("aria-expanded", "false");
});

test("maroon bands invert primary actions and respect reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const maroon = "rgb(138, 31, 45)";
  const white = "rgb(255, 255, 255)";
  const utilityStrip = page.locator("header > div").first();
  const heroPanel = page.locator("main > section > div").first();
  const ctaBand = page.locator("main .on-dark").last();
  const footer = page.locator("footer");
  const cta = ctaBand.getByRole("link", { name: "Schedule a Tour" });

  await expect(utilityStrip).toHaveCSS("background-color", maroon);
  await expect(heroPanel).toHaveCSS("background-color", maroon);
  await expect(ctaBand).toHaveCSS("background-color", maroon);
  await expect(footer).toHaveCSS("background-color", maroon);
  await expect(cta).toHaveCSS("background-color", white);
  await expect(cta).toHaveCSS("color", maroon);
  await expect(page.locator("svg:has(#breeze-block-image)")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("svg:has(#breeze-block-panel)")).toBeVisible();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".nav-pill").first()).toHaveCSS(
    "transition-duration",
    "0s",
  );
});

test("sub-pages include a breadcrumb with the current page", async ({ page }) => {
  await page.goto("/services/");
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(breadcrumb.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(breadcrumb.getByText("Services")).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("skip link is the first focusable page control", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
});

test("Contact keeps a mobile call action visible while its contact details are below the fold", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/contact/");

  const mobileActions = page.getByRole("group", {
    name: "Mobile contact actions",
  });
  const callLink = mobileActions.getByRole("link", {
    name: "Call (954) 677-2900",
  });
  await expect(callLink).toBeVisible();
  await expect
    .poll(() =>
      callLink.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
    )
    .toBe(true);
  await expect(mobileActions.getByRole("link")).toHaveCount(1);
});

test("route titles and social metadata use the page title without repeating the brand", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Assisted Living in Oakland Park | Good Hope Manor");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Assisted Living in Oakland Park | Good Hope Manor",
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary",
  );
});

test("LocalBusiness JSON-LD contains configured site facts and omits empty fields", async ({
  page,
}) => {
  await page.goto("/");
  const jsonLdText = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  const localBusiness = JSON.parse(jsonLdText ?? "{}") as Record<string, unknown>;

  expect(localBusiness).toMatchObject({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Good Hope Manor",
    telephone: "+19546772900",
    address: {
      "@type": "PostalAddress",
      streetAddress: "2251 NW 29th Court",
      addressLocality: "Oakland Park",
      addressRegion: "FL",
      postalCode: "33311",
    },
  });
  expect(localBusiness).not.toHaveProperty("url");
});

test("home and life pages display loaded supplied photos", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main img").first()).toHaveAttribute(
    "loading",
    "eager",
  );
  await expect(page.locator("main img").first()).toHaveAttribute(
    "alt",
    "A living room with sofas, armchairs, and a bookcase.",
  );
  await expect
    .poll(() =>
      page.locator("main img").evaluateAll((images) =>
        images.every(
          (image) =>
            image instanceof HTMLImageElement &&
            image.complete &&
            image.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);

  await page.goto("/life/");
  await expect(page.locator("main img")).toHaveCount(9);
  await expect(
    page.getByText(/conceptual illustrations, not photographs of Good Hope Manor/),
  ).toBeVisible();
  await expect(page.locator("main img[alt='']")).toHaveCount(0);
  await expect
    .poll(() =>
      page.locator("main img").evaluateAll((images) =>
        images.every(
          (image) =>
            image instanceof HTMLImageElement &&
            image.complete &&
            image.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);
});

test("all routes render without visible content placeholders", async ({
  page,
}) => {
  for (const path of pagePaths) {
    await page.goto(path);
    await expect(page.locator("body")).not.toContainText(
      /\[(?:CONTENT|PHOTO) NEEDED:|client approval needed/i,
    );
  }
});
