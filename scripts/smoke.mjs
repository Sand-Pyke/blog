import { chromium } from "playwright-core";
import { PrismaClient } from "@prisma/client";
import assert from "node:assert/strict";
const db = new PrismaClient(),
  b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  }),
  base = "http://127.0.0.1:3210",
  title = "local-smoke-" + Date.now();
try {
  const p = await b.newPage({
    viewport: { width: 1350, height: 820 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6500);
  p.on("pageerror", (e) => console.log("JS", e.message.slice(0, 160)));
  p.on("response", (r) => {
    if (r.status() >= 400 || r.url().includes("pet/"))
      console.log(r.status(), r.url().split("?")[0]);
  });
  const go = (path) => p.goto(base + path, { waitUntil: "networkidle" });
  await go("/");
  console.log("home", await p.title(), await p.locator(".card").count());
  await p.click("[aria-label=播放]");
  await p.click("[aria-label=桌面猫]");
  await p.waitForTimeout(1600);
  console.log(
    "cat",
    await p.frameLocator(".catFrame").locator("#live2dcanvas").count(),
  );
  await p.screenshot({ path: "preview-new.png" });
  if (await p.locator(".card").count()) {
    await p.click(".card");
    await p.waitForSelector("article");
  }
  console.log(
    "music",
    await p.locator("audio").evaluate((a) => [a.paused, a.currentTime]),
  );
  assert.equal((await p.request.get(base + "/admin/backup")).status(), 403);
  await go("/admin");
  await p.fill("[name=password]", process.env.ADMIN_PASSWORD);
  await p.click("form button");
  await p.waitForSelector(".metrics");
  await p.screenshot({ path: "preview-admin.png" });
  assert.equal((await p.request.get(base + "/admin/backup")).status(), 200);
  await p.fill("[name=title]", title);
  await p.fill("[name=body]", "## sample");
  await p.click("text=保存文章");
  await p.waitForSelector("[role=status]");
  const row = await db.entry.findFirstOrThrow({ where: { title } });
  assert.equal(row.live, false);
  assert(!(await (await p.request.get(base + "/")).text()).includes(title));
  console.log("draft private");
  await go("/admin?edit=" + row.slug);
  await p.check("[name=live]");
  await p.click("text=保存文章");
  await p.waitForSelector("[role=status]");
  await go("/read/" + row.slug);
  await p.fill("[name=author]", "smoke");
  await p.fill("[name=text]", "check-review");
  await p.click("text=提交评论");
  await p.waitForURL("**/*sent=1*");
  assert(!(await p.locator("article").innerText()).includes("check-review"));
  await go("/admin");
  await p
    .locator("form")
    .filter({ hasText: "check-review" })
    .getByText("通过审核")
    .click();
  await p.waitForSelector("[role=status]");
  await go("/read/" + row.slug);
  assert((await p.locator("article").innerText()).includes("check-review"));
  console.log("published + moderation ok");
  await go("/admin?edit=" + row.slug);
  await p.check("[name=confirm]");
  await p.click("text=永久删除");
  await p.waitForSelector("[role=status]");
  assert.equal(await db.entry.count({ where: { title } }), 0);
  await p.click("text=退出登录");
  await p.waitForSelector("[name=password]");
  assert.equal((await p.request.get(base + "/admin/backup")).status(), 403);
  console.log("delete + logout ok");
} finally {
  await b.close();
  await db.entry.deleteMany({ where: { title } });
  await db.$disconnect();
}
