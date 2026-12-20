"use server";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { admin, db, today } from "./db";
const val = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export async function login(f: FormData) {
  if (
    !process.env.ADMIN_PASSWORD ||
    val(f, "password") !== process.env.ADMIN_PASSWORD
  )
    redirect("/admin?error=1");
  const id = randomBytes(32).toString("hex");
  await db.session.deleteMany({ where: { expires: { lt: new Date() } } });
  await db.session.create({
    data: { id, expires: new Date(Date.now() + 86400000) },
  });
  (await cookies()).set("blog_session", id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 86400,
  });
  redirect("/admin");
}
export async function logout() {
  const c = await cookies();
  await db.session.deleteMany({
    where: { id: c.get("blog_session")?.value || "-" },
  });
  c.delete("blog_session");
  redirect("/admin");
}
export async function comment(f: FormData) {
  const slug = val(f, "slug"),
    author = val(f, "author"),
    text = val(f, "text");
  if (
    !author ||
    author.length > 32 ||
    !text ||
    text.length > 800 ||
    !(await db.entry.findFirst({ where: { slug, live: true, kind: "文章" } }))
  )
    return;
  await db.comment.create({ data: { author, text, slug } });
  redirect("/read/" + slug + "?sent=1#comments");
}
export async function applyLink(f: FormData) {
  const title = val(f, "title"),
    url = val(f, "url");
  if (
    !title ||
    title.length > 50 ||
    !/^https?:\/\//i.test(url) ||
    url.length > 512
  )
    return;
  await db.entry.create({ data: { kind: "友链", title, url, date: today() } });
  redirect("/?sent=1#links");
}
export async function manage(f: FormData) {
  if (!(await admin())) redirect("/admin");
  const slug = val(f, "slug"),
    op = val(f, "op");
  const current = slug ? await db.entry.findUnique({ where: { slug } }) : null;
  if (op === "approve" || op === "reject") {
    const where = { id: val(f, "id") };
    if (op === "approve")
      await db.comment.update({ where, data: { approved: true } });
    else await db.comment.delete({ where });
  } else if (op === "delete") {
    if (current && slug !== "profile" && val(f, "confirm") === "on")
      await db.entry.delete({ where: { slug } });
    else redirect("/admin?error=1");
  } else {
    const kind = current?.kind || val(f, "kind"),
      title = val(f, "title"),
      url = val(f, "url"),
      cover = val(f, "cover") || "night";
    if (
      !title ||
      ![
        "文章",
        "碎碎念",
        "项目",
        "相册",
        "音乐",
        "游戏",
        "友链",
        "站点",
      ].includes(kind) ||
      (kind === "站点" && slug !== "profile") ||
      (slug && !current) ||
      (url && !/^(https?:\/\/|\/(?![\/\\]))/i.test(url)) ||
      (["音乐", "友链"].includes(kind) && !url) ||
      !/^(night|sunset|replay|https?:\/\/.+|\/[^/].*)$/.test(cover)
    )
      redirect("/admin?error=1");
    const data = {
      title,
      kind,
      url,
      cover,
      body: val(f, "body"),
      intro: val(f, "intro"),
      tag: val(f, "tag") || "随笔",
      date: val(f, "date").replaceAll("-", ".") || today(),
      live: slug === "profile" || val(f, "live") === "on",
    };
    if (current) await db.entry.update({ where: { slug }, data });
    else await db.entry.create({ data });
  }
  revalidatePath("/", "layout");
  redirect("/admin?saved=1");
}
