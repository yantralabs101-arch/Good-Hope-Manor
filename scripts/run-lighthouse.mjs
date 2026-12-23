import { createReadStream } from "node:fs";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { createGzip } from "node:zlib";
import { chromium } from "@playwright/test";
import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";

const outputDirectory = resolve("out");
const reportDirectory = resolve("lighthouse-reports");
const repeatedRoutes = new Set(["/", "/life/"]);
const routes = [
  "/",
  "/about/",
  "/services/",
  "/life/",
  "/families/",
  "/reviews/",
  "/contact/",
];
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

function median(values) {
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.floor(sorted.length / 2)];
}

function routeReportName(route) {
  return route === "/" ? "home" : route.replace(/^\/|\/$/g, "").replace(/\//g, "-");
}

async function saveReports(route, sampleNumber, result) {
  const baseName = `${routeReportName(route)}-sample-${sampleNumber}`;
  const htmlReport = Array.isArray(result.report) ? result.report[0] : result.report;
  if (typeof htmlReport !== "string") {
    throw new Error(`Lighthouse did not generate an HTML report for ${route}.`);
  }

  await Promise.all([
    writeFile(resolve(reportDirectory, `${baseName}.html`), htmlReport, "utf8"),
    writeFile(
      resolve(reportDirectory, `${baseName}.json`),
      JSON.stringify(result.lhr),
      "utf8",
    ),
  ]);
}

function startStaticServer() {
  const server = createServer(async (request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(
        new URL(request.url ?? "/", "http://localhost").pathname,
      );
    } catch {
      response.writeHead(400).end();
      return;
    }

    let filePath = resolve(outputDirectory, `.${pathname}`);
    if (filePath !== outputDirectory && !filePath.startsWith(`${outputDirectory}${sep}`)) {
      response.writeHead(403).end();
      return;
    }

    try {
      if ((await stat(filePath)).isDirectory()) filePath = resolve(filePath, "index.html");
    } catch {
      if (!extname(filePath)) filePath = resolve(filePath, "index.html");
    }

    try {
      const file = await stat(filePath);
      if (!file.isFile()) throw new Error("Requested path is not a file.");
      const contentType =
        contentTypes[extname(filePath)] ?? "application/octet-stream";
      const compressible =
        contentType.startsWith("text/") ||
        ["application/json", "application/xml"].includes(contentType);
      const acceptsGzip =
        compressible && /\bgzip\b/.test(request.headers["accept-encoding"] ?? "");
      const headers = {
        "Content-Type": contentType,
        Vary: "Accept-Encoding",
      };
      if (acceptsGzip) headers["Content-Encoding"] = "gzip";
      else headers["Content-Length"] = file.size;
      response.writeHead(200, headers);
      if (request.method === "HEAD") response.end();
      else {
        const fileStream = createReadStream(filePath);
        if (acceptsGzip) fileStream.pipe(createGzip()).pipe(response);
        else fileStream.pipe(response);
      }
    } catch {
      response.writeHead(404).end("Not found");
    }
  });

  return new Promise((resolveListen, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new Error("Static preview server did not report a network port."));
        return;
      }
      resolveListen({ server, origin: `http://127.0.0.1:${address.port}` });
    });
  });
}

let staticServer;
let chrome;

try {
  await mkdir(reportDirectory, { recursive: true });
  staticServer = await startStaticServer();
  chrome = await launch({
    chromeFlags: ["--headless", "--no-sandbox"],
    chromePath: chromium.executablePath(),
  });
  let failed = false;

  for (const route of routes) {
    const sampleCount = repeatedRoutes.has(route) ? 3 : 1;
    const samples = [];

    for (let sampleNumber = 1; sampleNumber <= sampleCount; sampleNumber += 1) {
      const result = await lighthouse(
        new URL(route, staticServer.origin).toString(),
        {
          formFactor: "mobile",
          logLevel: "error",
          onlyCategories: ["performance", "accessibility", "seo"],
          output: ["html"],
          port: chrome.port,
          throttlingMethod: "simulate",
        },
      );
      if (!result) throw new Error(`Lighthouse returned no result for ${route}.`);
      await saveReports(route, sampleNumber, result);

      const scores = result.lhr.categories;
      const sample = {
        performance: scores.performance?.score ?? 0,
        accessibility: scores.accessibility?.score ?? 0,
        seo: scores.seo?.score ?? 0,
      };
      samples.push(sample);

      console.info(
        `${route} sample ${sampleNumber}/${sampleCount}: performance ${Math.round(sample.performance * 100)}, accessibility ${Math.round(sample.accessibility * 100)}, SEO ${Math.round(sample.seo * 100)}`,
      );

      if (sample.performance < 0.95) {
        const lcpBreakdown = result.lhr.audits["lcp-breakdown-insight"]?.details;
        if (lcpBreakdown?.items) {
          console.info(`  LCP breakdown: ${JSON.stringify(lcpBreakdown.items)}`);
        }

        const underperformingAudits = (scores.performance?.auditRefs ?? [])
          .filter(({ id, weight }) => weight > 0 && (result.lhr.audits[id]?.score ?? 1) < 1)
          .sort((left, right) => right.weight - left.weight)
          .slice(0, 5);
        for (const { id } of underperformingAudits) {
          const audit = result.lhr.audits[id];
          console.info(
            `  ${id}: ${audit?.displayValue ?? audit?.title ?? "score below 100"}`,
          );
        }
      }

      if (sample.accessibility < 1) {
        console.error(
          `${route} sample ${sampleNumber}: accessibility must score 100.`,
        );
        failed = true;
      }
      if (sample.seo < 0.95) {
        console.error(
          `${route} sample ${sampleNumber}: SEO must score at least 95.`,
        );
        failed = true;
      }
    }

    const performanceMedian = median(samples.map(({ performance }) => performance));
    console.info(
      `${route} performance median (${sampleCount} sample${sampleCount === 1 ? "" : "s"}): ${Math.round(performanceMedian * 100)}`,
    );
    if (performanceMedian < 0.95) failed = true;
  }

  if (failed) {
    console.error(
      "Lighthouse thresholds not met: performance ≥ 95, accessibility = 100, SEO ≥ 95.",
    );
    process.exitCode = 1;
  }
} catch (error) {
  console.error("Lighthouse run failed.", error);
  process.exitCode = 1;
} finally {
  await chrome?.kill();
  if (staticServer) {
    await new Promise((resolveClose, rejectClose) => {
      staticServer.server.close((error) => {
        if (error) rejectClose(error);
        else resolveClose();
      });
    });
  }
}
