"use client";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Feather,
  CodeXml,
  Gamepad2,
  Coffee,
  UserRound,
} from "lucide-react";
import { applyLink } from "./actions";
import Link from "next/link";
import { Cover } from "./cover";
import type { Item } from "./db";
export default function Home({
  entries,
  sent,
}: {
  entries: Item[];
  sent: boolean;
}) {
  const of = (k: string) => entries.filter((e) => e.kind === k);
  const profile = of("站点")[0],
    posts = of("文章");
  const [photo, pick] = useState<Item>();
  const [filter, set] = useState("全部");
  return (
    <main>
      <section
        className="hero"
        style={
          profile.url
            ? {
                backgroundImage:
                  "linear-gradient(90deg,#060b20aa,transparent),url(" +
                  JSON.stringify(profile.url) +
                  ")",
              }
            : undefined
        }
      >
        <div className="wrap">
          <div className="eyebrow">
            <i /> DEVELOPER　/　GAMER
          </div>
          <h1>
            Hey, I’m <span>{profile.title}.</span>
          </h1>
          <h2>{profile.intro}</h2>
          <p>在这里记录开发心得、峡谷故事和日常的小确幸。</p>
          <div className="flex gap-4">
            <a className="primary" href="#posts">
              阅读文章 <ArrowRight />
            </a>
            <a href="#about">
              <UserRound />
              关于我
            </a>
          </div>
        </div>
      </section>
      <div className="wrap">
        <section id="posts">
          <div className="heading flex items-center justify-between">
            <h2>
              <Feather />
              最新文章
            </h2>
            <div className="tabs">
              {["全部", ...new Set(posts.map((p) => p.tag))].map((t) => (
                <button
                  aria-pressed={filter === t}
                  onClick={() => set(t)}
                  key={t}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="cards">
            {posts.map((p, i) => {
              const Icon = [CodeXml, Gamepad2, Coffee][i % 3];
              return filter === "全部" || filter === p.tag ? (
                <Link href={"/read/" + p.slug} key={p.slug} className="card">
                  <Cover item={p}>
                    <b>
                      <Icon />
                      {p.tag}
                    </b>
                  </Cover>
                  <div className="copy">
                    <small>
                      <CalendarDays />
                      {p.date}
                    </small>
                    <h3>{p.title}</h3>
                    <p>{p.intro}</p>
                    <span>
                      阅读全文 <ArrowUpRight />
                    </span>
                  </div>
                </Link>
              ) : null;
            })}
          </div>
        </section>

        <div className="lower">
          {["项目", "碎碎念", "游戏", "友链"].map((k, i) => (
            <section key={k} id={["projects", "notes", "games", "links"][i]}>
              <h2>{["我的项目", "碎碎念", "游戏空间", "友情链接"][i]}</h2>
              {of(k).map((e) => (
                <div className="row" key={e.slug}>
                  {i === 1 && <small>{e.date}</small>}
                  {e.url ? (
                    <Link href={e.url}>{e.title} ↗</Link>
                  ) : i === 1 ? (
                    <p className="note-text">{e.title}</p>
                  ) : (
                    <strong>{e.title}</strong>
                  )}
                  {e.intro && <p>{e.intro}</p>}
                </div>
              ))}
              {i === 3 && (
                <details open={sent}>
                  <summary>申请友链</summary>
                  {sent && <p>申请已提交，等待审核。</p>}
                  <form action={applyLink}>
                    <input
                      required
                      maxLength={50}
                      name="title"
                      placeholder="网站名称"
                    />
                    <input
                      required
                      type="url"
                      pattern="https?://.+"
                      name="url"
                      placeholder="https://"
                    />
                    <button>提交申请</button>
                  </form>
                </details>
              )}
            </section>
          ))}
        </div>
        <section className="album">
          <h2>相册</h2>
          <div className="cards">
            {of("相册").map((e) => (
              <button key={e.slug} onClick={() => pick(e)}>
                <Cover item={e} />
                {e.title}
              </button>
            ))}
          </div>
          {photo && (
            <dialog
              ref={(e) => {
                if (e && !e.open) e.showModal();
              }}
              onClose={() => pick(undefined)}
            >
              <Cover item={photo} />
              <div className="bar">
                <h3>{photo.title}</h3>
                <button onClick={() => pick(undefined)}>关闭</button>
              </div>
              {photo.intro}
            </dialog>
          )}
        </section>
        <section id="about">
          <h2>关于我</h2>
          <p>{profile.body.join(" ")}</p>
        </section>
      </div>
    </main>
  );
}
