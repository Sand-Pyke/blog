import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import { cache } from "react";
const shared = globalThis as typeof globalThis & { blog?: PrismaClient };
export const db = (shared.blog ??= new PrismaClient());
export const today = () =>
  new Date()
    .toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" })
    .replaceAll("-", ".");
export const publicEntries = cache(async () =>
  (
    await db.entry.findMany({
      where: { live: true },
      orderBy: [{ date: "desc" }, { slug: "asc" }],
    })
  ).map((e) => ({ ...e, body: e.body.split(/\n\s*\n/) })),
);
export type Item = Awaited<ReturnType<typeof publicEntries>>[number];
export async function admin() {
  const id = (await cookies()).get("blog_session")?.value;
  return (
    !!id &&
    !!(await db.session.findFirst({
      where: { id, expires: { gt: new Date() } },
    }))
  );
}
