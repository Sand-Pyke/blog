import { db, publicEntries } from "../../db";
import { comment } from "../../actions";
import { Cover } from "../../cover";
import { notFound } from "next/navigation";
import Link from "next/link";
import Markdown from "react-markdown";
type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sent?: string }>;
};
async function get({ params }: Props) {
  const items = await publicEntries(),
    posts = items.filter((e) => e.kind === "文章"),
    { slug } = await params;
  const p = posts.find((e) => e.slug === slug) ?? notFound();
  return { p, posts, name: items.find((e) => e.slug === "profile")!.title };
}
export async function generateMetadata(props: Props) {
  const { p } = await get(props);
  return { title: p.title, description: p.intro };
}
export default async function Article(props: Props) {
  const { p, posts, name } = await get(props);
  const comments = await db.comment.findMany({
    where: { slug: p.slug, approved: true },
    orderBy: { created: "desc" },
  });
  return (
    <article className="wrap">
      <div className="progress" />
      <Link href="/#posts">← 返回文章列表</Link>
      <h1>{p.title}</h1>
      <small>
        {p.date}　·　{p.tag}　·　{name}
      </small>
      <Cover item={p} />
      <div className="prose">
        <Markdown>{p.body.join("\n\n")}</Markdown>
      </div>
      {posts.length > 1 && (
        <Link
          href={"/read/" + posts[(posts.indexOf(p) + 1) % posts.length].slug}
        >
          下一篇 →
        </Link>
      )}
      <section id="comments" className="panel">
        <h2>评论 · {comments.length}</h2>
        {comments.map((c) => (
          <div className="row" key={c.id}>
            <small>
              {c.author} · {c.created.toLocaleDateString("zh-CN")}
            </small>
            <p>{c.text}</p>
          </div>
        ))}
        {(await props.searchParams).sent && <p>评论已提交，审核后显示。</p>}
        <form action={comment}>
          <input type="hidden" name="slug" value={p.slug} />
          <input name="author" placeholder="昵称" maxLength={32} required />
          <textarea
            name="text"
            rows={3}
            placeholder="分享你的想法"
            maxLength={800}
            required
          />
          <button>提交评论</button>
        </form>
      </section>
    </article>
  );
}
