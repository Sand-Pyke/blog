import { PrismaClient } from "@prisma/client";
import { posts } from "../app/data.ts";
import { copyFileSync, cpSync, existsSync, mkdirSync } from "node:fs";
const db = new PrismaClient();
try {
  if (!(await db.entry.findUnique({ where: { slug: "profile" } }))) {
    await db.entry.createMany({
      data: [
        ...posts.map((p) => ({
          ...p,
          live: true,
          cover: p.slug,
          kind: "文章",
          body: p.body.join("\n\n"),
        })),
        ...[
          [
            "profile",
            "站点",
            "Supti",
            "代码之外，生活之中。",
            "你好，我是 Supti。喜欢把想法写成代码，也喜欢和朋友组队去峡谷冒险。这里收集了我的开发笔记、游戏复盘和散步时遇见的风景。",
          ],
          [
            "blog",
            "项目",
            "Supti · 个人博客",
            "用 Next.js 和 TypeScript 搭建的个人空间。",
            "",
            "/read/night",
          ],
          ["first", "碎碎念", "把星空调暗了一点，现在读字舒服多了。"],
          [
            "game",
            "游戏",
            "英雄联盟",
            "喜欢组队，也喜欢赛后一起复盘。",
            "",
            "/read/replay",
          ],
          ["evening", "相册", "海边的末班车", "日落时分", "", "", "sunset"],
          ["skyline", "相册", "夜航", "城市上空", "", "", "night"],
          ["wild", "相册", "秘境", "林间微光", "", "", "replay"],
        ].map(
          ([
            slug,
            kind,
            title,
            intro = "",
            body = "",
            url = "",
            cover = "night",
          ]) => ({
            slug,
            kind,
            title,
            intro,
            body,
            url,
            cover,
            live: true,
            date: "2026.12.18",
          }),
        ),
      ],
    });
  }
} finally {
  await db.$disconnect();
}
mkdirSync("public/pet", { recursive: true });
for (const f of ["L2Dwidget.min.js", "L2Dwidget.0.min.js", "LICENSE"])
  copyFileSync(
    "node_modules/live2d-widget/" + (f === "LICENSE" ? "" : "lib/") + f,
    "public/pet/" + f,
  );
cpSync("node_modules/live2d-widget-model-hijiki/assets", "public/pet/assets", {
  recursive: true,
});
