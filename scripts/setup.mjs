import { PrismaClient } from "@prisma/client";

import { copyFileSync, cpSync, mkdirSync } from "node:fs";
const db = new PrismaClient();
try {
  await db.entry.upsert({
    where: { slug: "profile" },
    update: {},
    create: {
      slug: "profile",
      kind: "站点",
      title: "Supti",
      live: true,
      date: new Date()
        .toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" })
        .replaceAll("-", "."),
    },
  });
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
