// Screenshots pages at 1440 / 768 / 390 widths into shots/.
// Usage: node scripts/shots.mjs <name> <path> [more paths...]
// Uses the sandbox Chromium (Playwright's own download is approval-blocked).
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.env.SHOT_BASE || "http://localhost:3100";
const [name, ...paths] = process.argv.slice(2);
mkdirSync("shots", { recursive: true });

const browser = await chromium.launch({
  executablePath: "/opt/meta-chromium/chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
for (const width of [1440, 768, 390]) {
  const page = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 900 },
  });
  for (const p of paths) {
    const slug = p === "/" ? "home" : p.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
    await page.goto(`${BASE}${p}`, { waitUntil: "networkidle", timeout: 45000 }).catch(() =>
      page.goto(`${BASE}${p}`, { waitUntil: "load", timeout: 45000 }),
    );
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/${name}-${slug}-${width}.png`, fullPage: true });
    console.log(`shot ${name}-${slug}-${width}.png`);
  }
  await page.close();
}
await browser.close();
