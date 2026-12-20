import { db, admin, today, publicEntries } from "../db";
import { login, logout, manage } from "../actions";
import Editor from "./editor";
export const metadata = { title: "管理中心", robots: { index: false } };
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const { edit, kind, saved, error } = await searchParams;
  if (!(await admin()))
    return (
      <main className="wrap panel login">
        <small>
          {(await publicEntries()).find((e) => e.slug === "profile")?.title}
          　/　STUDIO
        </small>
        <h1>管理中心</h1>
        <form action={login}>
          <label>
            管理员密码
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
            />
          </label>
          {error && <p role="alert">密码不正确，请重试</p>}
          <button>登录</button>
        </form>
      </main>
    );
  const entries = await db.entry.findMany({ orderBy: { date: "desc" } });
  const comments = await db.comment.findMany({
    include: { article: true },
    orderBy: { created: "desc" },
  });
  const top = await db.visit.groupBy({
    by: ["path"],
    _count: { path: true },
    orderBy: { _count: { path: "desc" } },
    take: 5,
  });
  const current = entries.find((e) => e.slug === edit);
  return (
    <main className="wrap studio">
      <div className="bar">
        <h1>管理中心</h1>
        <a href="/admin/backup" download>
          导出 JSON
        </a>
        <form action={logout}>
          <button>退出登录</button>
        </form>
      </div>
      {error && <p role="alert">请检查标题、链接、封面或删除确认。</p>}
      {saved && <p role="status">已保存更改</p>}
      <div className="metrics">
        {[
          ["今日浏览", await db.visit.count({ where: { day: today() } })],
          [
            "发布文章",
            entries.filter((e) => e.kind === "文章" && e.live).length,
          ],
          ["待审评论", comments.filter((c) => !c.approved).length],
          [
            "待审友链",
            entries.filter((e) => e.kind === "友链" && !e.live).length,
          ],
        ].map(([k, v]) => (
          <div className="panel" key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <div className="columns">
        <aside className="panel">
          <h2>内容库</h2>
          <div className="bar">
            {["文章", "碎碎念", "项目", "相册", "游戏", "音乐", "友链"].map(
              (k) => (
                <a key={k} href={"/admin?kind=" + k + "#editor"}>
                  ＋{k}
                </a>
              ),
            )}
          </div>
          {entries.map((e) => (
            <a
              className="row"
              key={e.slug}
              href={"/admin?edit=" + e.slug + "#editor"}
            >
              <small>
                {e.kind} · {e.live ? "已发布" : "未公开"}
              </small>
              {e.title}
            </a>
          ))}
          <h2>热门页面</h2>
          {top.map((t) => (
            <p key={t.path}>
              {entries.find((e) => "/read/" + e.slug === t.path)?.title ||
                t.path}{" "}
              · {t._count.path}
            </p>
          ))}
        </aside>
        <Editor
          key={edit || kind || "new"}
          item={current}
          kind={current?.kind || kind || "文章"}
          date={today()}
        />
      </div>
      <section className="panel">
        <h2>评论管理</h2>
        {!comments.length && <p>还没有评论</p>}
        {comments.map((c) => (
          <form className="row" key={c.id} action={manage}>
            <input type="hidden" name="id" value={c.id} />
            <small>
              {c.article.title} · {c.author} ·{" "}
              {c.approved ? "已公开" : "待审核"}
            </small>
            <p>{c.text}</p>
            {!c.approved && (
              <button name="op" value="approve">
                通过审核
              </button>
            )}{" "}
            <button name="op" value="reject">
              删除评论
            </button>
          </form>
        ))}
      </section>
    </main>
  );
}
