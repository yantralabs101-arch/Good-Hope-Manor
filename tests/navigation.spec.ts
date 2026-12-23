import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { canResizeViewport } from "./viewport";

const routes = [
  { path: "/", label: "Home" },
  { path: "/about/", label: "About Us" },
  { path: "/services/", label: "Care & Services" },
  { path: "/life/", label: "Life at Good Hope" },
  { path: "/updates/", label: "Community Updates" },
  { path: "/families/", label: "For Families" },
  { path: "/reviews/", label: "Reviews" },
  { path: "/referrals/", label: "Referral Partners" },
  { path: "/contact/", label: "Contact" },
];
const pagePaths = routes.map((route) => route.path);
const allPagePaths = [...pagePaths, "/privacy/", "/accessibility/"];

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
  test.skip(!canResizeViewport(test.info()));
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
  const canResize = canResizeViewport(test.info());
  if (canResize) {
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  await page.goto("/");

  const maroon = "rgb(138, 31, 45)";
  const white = "rgb(255, 255, 255)";
  const utilityStrip = page.locator("header > div").first();
  const ctaBand = page.locator("main .on-dark").last();
  const footer = page.locator("footer");
  const cta = ctaBand.getByRole("link", { name: "Schedule a Tour" });

  await expect(utilityStrip).toHaveCSS("background-color", maroon);
  await expect(ctaBand).toHaveCSS("background-color", maroon);
  await expect(footer).toHaveCSS("background-color", maroon);
  await expect(cta).toHaveCSS("background-color", white);
  await expect(cta).toHaveCSS("color", maroon);
  await expect(page.locator("svg:has(#breeze-block-image)")).toBeVisible();

  if (canResize) {
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileBreezePattern = page.locator("svg:has(#breeze-block-panel)");
    await expect(mobileBreezePattern).toBeVisible();
    await expect(mobileBreezePattern).toHaveCSS("color", maroon);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator('header nav[aria-label="Primary"] a').first()).toHaveCSS(
    "transition-duration",
    "0s",
  );
});

test("sub-pages include a breadcrumb with the current page", async ({ page }) => {
  await page.goto("/services/");
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(breadcrumb.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(breadcrumb.getByText("Care & Services")).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("skip link is the first focusable page control", async ({ page }) => {
  await page.goto("/");
  const skipLink = page.getByRole("link", { name: "Skip to main content" });
  if (test.info().project.name === "safari-webkit") {
    const firstFocusableHref = await page.evaluate(() => {
      const focusable = Array.from(
        document.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).find((element) => {
        const style = getComputedStyle(element);
        return style.display !== "none" && style.visibility !== "hidden";
      });

      return focusable?.getAttribute("href") ?? "";
    });
    expect(firstFocusableHref).toBe("#main");
    return;
  }

  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
});

test("Contact keeps a mobile call action visible while its contact details are below the fold", async ({
  page,
}) => {
  test.skip(!canResizeViewport(test.info()));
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

test("the About lead photo is loaded eagerly", async ({ page }) => {
  await page.goto("/about/");
  await expect(page.locator("main img").first()).toHaveAttribute(
    "loading",
    "eager",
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
      streetAddress: "2251 NW 29th Ct.",
      addressLocality: "Oakland Park",
      addressRegion: "FL",
      postalCode: "33311",
    },
  });
  expect(localBusiness).not.toHaveProperty("url");
});

test("home displays approved illustrations and life displays loaded supplied photos", async ({
  page,
}) => {
  await page.goto("/");
  const heroBackground = page.locator(
    'img[alt="Illustrative image of three older adults smiling together in a garden."]',
  );
  await expect(heroBackground).toBeVisible();
  await expect(heroBackground).toHaveAttribute("fetchpriority", "high");
  const imageUrl = await heroBackground.evaluate((image) => {
    return image instanceof HTMLImageElement ? image.currentSrc : "";
  });
  if (!imageUrl) {
    throw new Error("Homepage hero image URL was not found.");
  }
  const imageResponse = await page.request.get(imageUrl);
  expect(imageResponse.ok()).toBe(true);
  const caregivingIllustration = page.getByRole("img", {
    name: "Illustrative image of a caregiver talking with an older woman in a garden.",
  });
  await caregivingIllustration.scrollIntoViewIfNeeded();
  await expect(caregivingIllustration).toBeVisible();
  await expect
    .poll(() =>
      caregivingIllustration.evaluate(
        (image) =>
          image instanceof HTMLImageElement &&
          image.complete &&
          image.naturalWidth > 0,
      ),
    )
    .toBe(true);
  await page.goto("/life/");
  await expect(page.locator("main img")).toHaveCount(6);
  await expect(page.locator("main img[alt='']")).toHaveCount(0);
  for (const image of await page.locator("main img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate(
          (element) =>
            element instanceof HTMLImageElement &&
            element.complete &&
            element.naturalWidth > 0,
        ),
      )
      .toBe(true);
  }
});

test("homepage hero background covers the section at responsive widths", async ({
  page,
}) => {
  const canResize = canResizeViewport(test.info());
  const heroBackground = page.locator(
    'img[alt="Illustrative image of three older adults smiling together in a garden."]',
  );

  for (const width of canResize ? [1440, 768, 390, 320] : [1280]) {
    if (canResize) {
      await page.setViewportSize({ width, height: 900 });
    }
    await page.goto("/");
    await expect(heroBackground).toHaveCSS("object-fit", "cover");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Schedule a Tour" }).first()).toBeVisible();
    await expect
      .poll(() =>
        heroBackground.evaluate((image) => {
          if (!(image instanceof HTMLImageElement)) return "";
          return new URL(image.currentSrc).pathname.includes(
            "garden-laughter-mobile",
          )
            ? "mobile"
            : "desktop";
        },
        ),
      )
      .toBe(width <= 639 ? "mobile" : "desktop");

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  }
});

test("home feature section presents client-approved text responsively", async ({
  page,
}) => {
  const canResize = canResizeViewport(test.info());
  const section = page.getByRole("region", {
    name: "Why Families Choose Good Hope Manor",
  });

  await page.goto("/");

  for (const width of canResize ? [1440, 768, 390, 320] : [1280]) {
    if (canResize) {
      await page.setViewportSize({ width, height: 900 });
    }
    await expect(section).toBeVisible();
    await expect(section.getByRole("img")).toHaveCount(0);
    await expect(
      section.getByRole("heading", { name: "Long-Tenured Staff" }),
    ).toBeVisible();
    await expect(
      section.getByRole("heading", {
        name: "Table-Service Dining",
        exact: true,
      }).first(),
    ).toBeVisible();
    await expect(
      section.getByRole("heading", { name: "Meaningful Activities" }),
    ).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  }
});

test("family care approach has a clear responsive editorial layout", async ({
  page,
}) => {
  const canResize = canResizeViewport(test.info());
  const section = page
    .locator("section")
    .filter({
      has: page.getByRole("heading", {
        name: "Personalized Assisted Living",
      }),
    });

  for (const width of canResize ? [1440, 1024, 768, 390, 320] : [1280]) {
    if (canResize) {
      await page.setViewportSize({ width, height: 900 });
    }
    await page.goto("/");

    await expect(
      section.getByRole("heading", {
        name: "Personalized Assisted Living",
      }),
    ).toBeVisible();
    await expect(
      section.getByRole("img", {
        name: "Illustrative image of a caregiver talking with an older woman in a garden.",
      }),
    ).toBeVisible();
    await expect(section.locator("p").first()).toBeVisible();
    await expect(
      section.getByRole("link", { name: "Explore Care & Services" }),
    ).toHaveAttribute("href", "/services/");

    const columnCount = await section
      .locator(".grid")
      .evaluate((layout) =>
        getComputedStyle(layout).gridTemplateColumns.split(" ").length,
      );
    expect(columnCount).toBe(width >= 1024 ? 2 : 1);

    const hasHorizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  }
});

test("the two editorial sections preserve the rose-petal corners responsively", async ({
  page,
}) => {
  const canResize = canResizeViewport(test.info());
  await page.goto("/");

  const sections = [
    page
      .locator("section")
      .filter({
        has: page.getByRole("heading", {
          name: "Family Owned. Personally Committed.",
        }),
      }),
    page
      .locator("section")
      .filter({
        has: page.getByRole("heading", {
          name: "Personalized Assisted Living",
        }),
      }),
  ];

  const viewports = canResize
    ? [
        [1920, 1080],
        [1440, 900],
        [1024, 768],
        [768, 1024],
        [390, 844],
        [375, 667],
        [844, 390],
      ]
    : [[1280, 720]];
  for (const [width, height] of viewports) {
    if (canResize) {
      await page.setViewportSize({ width, height });
    }

    for (const section of sections) {
      const upperLeftPetal = section.locator("img.rose-petal-upper-left");
      const lowerRightPetal = section.locator("img.rose-petal-lower-right");
      const heading = section.getByRole("heading").first();

      await section.scrollIntoViewIfNeeded();
      await expect(upperLeftPetal).toHaveAttribute(
        "src",
        /rose-petal-upper-left/,
      );
      await expect(lowerRightPetal).toHaveAttribute(
        "src",
        /rose-petal-lower-right/,
      );
      await expect(upperLeftPetal).toHaveCSS("object-fit", "contain");
      await expect(lowerRightPetal).toHaveCSS("object-fit", "contain");
      await expect(upperLeftPetal).toHaveCSS("filter", "none");
      await expect(lowerRightPetal).toHaveCSS("filter", "none");
      await expect(upperLeftPetal).toHaveCSS("mask-image", /radial-gradient/);
      await expect(lowerRightPetal).toHaveCSS("mask-image", /radial-gradient/);
      await expect(upperLeftPetal).toHaveJSProperty("naturalWidth", 360);
      await expect(upperLeftPetal).toHaveJSProperty("naturalHeight", 300);
      await expect(lowerRightPetal).toHaveJSProperty("naturalWidth", 360);
      await expect(lowerRightPetal).toHaveJSProperty("naturalHeight", 330);
      await expect(section).toHaveCSS("overflow", "hidden");
      await expect(section).toHaveCSS(
        "background-color",
        "rgb(249, 247, 241)",
      );
      await expect(heading).toHaveCSS("filter", "none");
      await expect(upperLeftPetal).toBeVisible();
      await expect(lowerRightPetal).toBeVisible();

      const sectionWidth = await section.evaluate(
        (element) => element.getBoundingClientRect().width,
      );
      for (const petal of [upperLeftPetal, lowerRightPetal]) {
        const petalWidth = await petal.evaluate(
          (element) => element.getBoundingClientRect().width,
        );
        expect(petalWidth).toBeLessThan(sectionWidth / 2);
      }
    }

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  }
});

test("the two editorial sections have no serious accessibility violations", async ({
  page,
}) => {
  if (canResizeViewport(test.info())) {
    await page.setViewportSize({ width: 390, height: 844 });
  }
  await page.goto("/");

  const results = await new AxeBuilder({ page })
    .include(".corner-petal-section")
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22a",
      "wcag22aa",
    ])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("community photo gallery includes all spaces and supports manual navigation", async ({
  page,
}) => {
  const canResize = canResizeViewport(test.info());
  const expectedPhotoNames = [
    "A living room with sofas, armchairs, and a bookcase.",
    "Dining room with tables, chairs, and windows.",
    "Bedroom with a bed, chair, and bedside furniture.",
    "A shared room with bookshelves, a television, a table, and chairs.",
    "Dining room with tables, chairs, and blue tablecloths.",
    "Bathroom with grab bars, a shower seat, and a walk-in shower.",
  ];
  const gallery = page.getByRole("region", {
    name: "Photographs of living, dining, bedroom, and bathroom spaces",
  });

  for (const width of canResize ? [1440, 768, 390, 320] : [1280]) {
    if (canResize) {
      await page.setViewportSize({ width, height: 900 });
    }
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Spaces to picture everyday life" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Explore life at Good Hope Manor" }),
    ).toHaveAttribute("href", "/life/");
    const sectionTint = await page
      .locator(".community-life-section")
      .evaluate((section) => {
        const channels = getComputedStyle(section)
          .backgroundColor.match(/[\d.]+/g)
          ?.slice(0, 3)
          .map(Number);

        return channels?.map((channel) =>
          Math.round(channel <= 1 ? channel * 255 : channel),
        );
      });
    expect(sectionTint).toEqual([245, 238, 233]);
    await expect(gallery.locator("li")).toHaveCount(expectedPhotoNames.length);

    for (const name of expectedPhotoNames) {
      await expect(gallery.getByRole("img", { name })).toHaveCount(1);
    }

    const hasHorizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  }

  const nextButton = page.getByRole("button", { name: "Next spaces" });
  const previousButton = page.getByRole("button", { name: "Previous spaces" });
  const controlsMatchScrollPosition = async () => {
    const canScroll = await gallery.evaluate((element) => {
      const galleryLeft = element.getBoundingClientRect().left;
      const cards = Array.from(element.querySelectorAll("li"));
      const previousCard = cards
        .slice()
        .reverse()
        .find((card) => card.getBoundingClientRect().left < galleryLeft - 1);
      const nextCard = cards.find(
        (card) => card.getBoundingClientRect().left > galleryLeft + 1,
      );
      const maxScrollLeft = element.scrollWidth - element.clientWidth;
      const previousTarget = previousCard
        ? Math.max(
            0,
            element.scrollLeft +
              previousCard.getBoundingClientRect().left -
              galleryLeft,
          )
        : element.scrollLeft;
      const nextTarget = nextCard
        ? Math.min(
            maxScrollLeft,
            element.scrollLeft + nextCard.getBoundingClientRect().left - galleryLeft,
          )
        : element.scrollLeft;

      return {
        backward: element.scrollLeft - previousTarget > 1,
        forward: nextTarget - element.scrollLeft > 1,
      };
    });

    return (
      (await previousButton.isEnabled()) === canScroll.backward &&
      (await nextButton.isEnabled()) === canScroll.forward
    );
  };
  await expect(gallery).toHaveCSS("touch-action", "pan-x");
  await expect(gallery.locator("ul")).toHaveCSS("animation-name", "none");
  await expect
    .poll(() => gallery.evaluate((element) => element.scrollLeft))
    .toBe(0);
  await page.waitForTimeout(500);
  await expect
    .poll(() => gallery.evaluate((element) => element.scrollLeft))
    .toBe(0);
  await expect(previousButton).toBeDisabled();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gallery.focus();
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => gallery.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(0);
  await page.keyboard.press("ArrowLeft");
  await expect
    .poll(() => gallery.evaluate((element) => element.scrollLeft))
    .toBe(0);

  await nextButton.click();
  await expect(previousButton).toBeEnabled();
  await expect
    .poll(() => gallery.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(0);
  await expect.poll(controlsMatchScrollPosition).toBe(true);

  const positionBeforeReducedMotionNavigation = await gallery.evaluate(
    (element) => element.scrollLeft,
  );
  await nextButton.click();
  await expect
    .poll(() => gallery.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(positionBeforeReducedMotionNavigation);
  await expect.poll(controlsMatchScrollPosition).toBe(true);

  for (let index = 0; index < expectedPhotoNames.length; index += 1) {
    if (await previousButton.isDisabled()) {
      break;
    }

    const previousPosition = await gallery.evaluate(
      (element) => element.scrollLeft,
    );
    await previousButton.click();
    await expect
      .poll(() => gallery.evaluate((element) => element.scrollLeft))
      .toBeLessThan(previousPosition);
    const currentPosition = await gallery.evaluate(
      (element) => element.scrollLeft,
    );
    if (currentPosition <= 1) {
      await expect(previousButton).toBeDisabled();
    } else {
      await expect(previousButton).toBeEnabled();
    }
    await expect.poll(controlsMatchScrollPosition).toBe(true);
  }
  await expect(previousButton).toBeDisabled();
  await expect
    .poll(() => gallery.evaluate((element) => element.scrollLeft))
    .toBeLessThanOrEqual(1);

  for (let index = 0; index < expectedPhotoNames.length; index += 1) {
    if (await nextButton.isDisabled()) {
      break;
    }

    const previousPosition = await gallery.evaluate(
      (element) => element.scrollLeft,
    );
    await nextButton.click();
    await expect
      .poll(() => gallery.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(previousPosition);
    await expect.poll(controlsMatchScrollPosition).toBe(true);
  }
  await expect(nextButton).toBeDisabled();
  await expect
    .poll(() =>
      gallery.locator("img").evaluateAll((images) =>
        images.every(
          (image) =>
            image instanceof HTMLImageElement &&
            image.complete &&
            image.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);

  const endPosition = await gallery.evaluate((element) => element.scrollLeft);
  await previousButton.click();
  await expect
    .poll(() => gallery.evaluate((element) => element.scrollLeft))
    .toBeLessThan(endPosition);
});

test("community photo gallery has no serious accessibility violations", async ({
  page,
}) => {
  if (canResizeViewport(test.info())) {
    await page.setViewportSize({ width: 390, height: 844 });
  }
  await page.goto("/");

  const results = await new AxeBuilder({ page })
    .include(".community-life-section")
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22a",
      "wcag22aa",
    ])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("all routes render without visible content placeholders", async ({
  page,
}) => {
  for (const path of allPagePaths) {
    await page.goto(path);
    await expect(page.locator("body")).not.toContainText(
      /\[(?:CONTENT|PHOTO) NEEDED:|client approval needed/i,
    );
  }
});
