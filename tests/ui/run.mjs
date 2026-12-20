import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  for (const width of [1024, 375])
    for (const dark of [false, true]) {
      const p = await b.newPage({
        viewport: { width, height: 900 },
        reducedMotion: width === 375 ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(1800);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      await p.goto(
        new URL("./node_modules/.cache/porl-ui/index.html", import.meta.url)
          .href,
      );
      if (dark)
        await p.evaluate(() => {
          document.documentElement.dataset.theme = "dark";
          document.documentElement.style.colorScheme = "dark";
        });
      const role = (r, n) => p.getByRole(r, { name: n, exact: true });
      const txt = (t) => p.getByText(t, { exact: true });
      const log = async (t) => {
        await p.waitForFunction(
          (t) => document.querySelector("output").textContent === t,
          t,
        );
      };
      const key = (k) => p.keyboard.press(k);
      async function check(name, fn) {
        try {
          await fn();
          console.log(width, dark ? "dark" : "light", name, "OK");
        } catch (e) {
          process.exitCode = 1;
          console.log(
            width,
            dark ? "dark" : "light",
            name,
            e.message.slice(0, 240),
          );
          console.log((await p.locator("body").ariaSnapshot()).slice(-950));
          await key("Escape");
          await p.reload();
        }
      }
      await check("Breadcrumb", async () => {
        await txt("PORL").click();
        await log("home");
      });
      await check("Dropdown", async () => {
        await role("button", "Space").click();
        await role("menuitem", "Backend").click();
        await log("team");
      });
      await check("Table", async () => {
        await p.locator("th button").first().click();
        await p.waitForFunction(() =>
          document.querySelector("tbody tr").textContent.includes("POR-21"),
        );
      });
      await check("Tabs Card Badge Avatar Button", async () => {
        await role("tab", "Graph").click();
        await p
          .locator(".ui-crd")
          .filter({ hasText: "Implement authentication" })
          .getByText("Blocked", { exact: true })
          .waitFor();
        await txt("ML").waitFor();
        await txt("Inspect").click();
        await log("button");
        await role("tab", "List").click();
        await txt("POR-22").waitFor();
      });
      await check("Dialog Command", async () => {
        await txt("Search").click();
        const input = p.locator("[role=dialog] input");
        await input.fill("Supabase");
        await input.press("Enter");
        await log("POR-22");
        await key("Escape");
        await p.getByRole("dialog").waitFor({ state: "hidden" });
      });
      await check("Drawer", async () => {
        await txt("Details").click();
        await txt("Blocked by POR-22").waitFor();
        await key("Escape");
        await p.getByRole("dialog").waitFor({ state: "hidden" });
      });
      await check("Combobox", async () => {
        const i = p.locator("input[role=combobox]");
        await i.fill("Dav");
        await txt("Davyd").waitFor();
        await i.press("ArrowDown");
        await i.press("Enter");
        await log("Davyd");
      });
      await check("Morph", async () => {
        await p.locator("button[role=combobox]").click();
        assert.equal(
          await role("option", "In Progress").getAttribute("aria-disabled"),
          "true",
        );
        await role("option", "Canceled").click();
        await log("Canceled");
      });
      assert.deepEqual(errors, []);
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
      await p.close();
    }
} finally {
  await b.close();
}
