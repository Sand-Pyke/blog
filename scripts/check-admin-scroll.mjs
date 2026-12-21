import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:33419";
const proc = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "33419",
  ],
  { stdio: ["ignore", "pipe", "inherit"] },
);
let browser;
try {
  await new Promise((ok, bad) => {
    proc.stdout.on("data", (b) => {
      if (b.toString().includes("Ready")) ok();
    });
    proc.on("exit", bad);
  });
  browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage();
  p.setDefaultTimeout(4500);
  await p.goto(base + "/admin", { waitUntil: "networkidle" });
  await p.fill("[name=password]", process.env.ADMIN_PASSWORD);
  await p.click("form button");
  await p.waitForSelector(".metrics");
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [1280, 720],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.goto(base + "/admin?kind=文章", { waitUntil: "networkidle" });
    await p.evaluate(async () => {
      await document.fonts.ready;
      scrollTo(
        0,
        document.querySelector(".create-panel").getBoundingClientRect().top +
          scrollY -
          32,
      );
      window.yLogs = [];
      window.addEventListener("scroll", () => window.yLogs.push(scrollY));
    });
    const before = await p.evaluate(() => scrollY);
    let loads = 0;
    const listener = () => loads++;
    p.on("load", listener);
    for (const kind of ["碎碎念", "项目", "相册", "游戏", "音乐", "文章"]) {
      await p.getByText("＋" + kind, { exact: true }).click();
      await p
        .locator("#editor h2")
        .filter({ hasText: "新建" + kind })
        .waitFor();
      await p.waitForTimeout(105);
      assert.equal(
        await p.locator("[aria-current=page]").innerText(),
        "＋" + kind,
      );
    }
    p.off("load", listener);
    const result = await p.evaluate(() => [
      scrollY,
      window.yLogs,
      document.body.scrollWidth,
    ]);
    console.log({ width, before, result, loads });
    assert.equal(loads, 0);
    assert.equal(before, result[0]);
    assert(result[1].every((y) => y === before));
    assert(result[2] <= width);
  }
  await p.click("text=退出登录");
  await p.waitForSelector("[name=password]");
} finally {
  await browser?.close();
  proc.kill();
}
