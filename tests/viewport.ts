import type { TestInfo } from "@playwright/test";

export function canResizeViewport(testInfo: TestInfo): boolean {
  // The Playwright-managed Firefox build hangs on Windows when resizing an existing page.
  return !(process.platform === "win32" && testInfo.project.name === "firefox");
}
