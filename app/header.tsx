"use client";
import { useEffect, useState, useRef } from "react";
import { fontOptions } from "./fonts";
import { Type, Search, Sun, Moon, Menu, X, Orbit } from "lucide-react";
import Link from "next/link";
import type { Item } from "./db";
import { usePathname } from "next/navigation";
export default function Header({
  font,
  posts,
  name,
}: {
  font: string;
  posts: Item[];
  name: string;
}) {
  const path = usePathname();
  const [open, set] = useState(false),
    [light, toggle] = useState(false),
    [q, query] = useState(""),
    [active, select] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  function search() {
    set(false);
    query("");
    modal.current?.showModal();
    modal.current?.querySelector("input")?.focus();
  }
  useEffect(() => {
    toggle(localStorage.theme === "light");
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search();
      }
      if (e.key === "Escape") set(false);
    }
    function change() {
      select(
        location.pathname === "/"
          ? location.hash.slice(1).replace(/^top$/, "")
          : location.pathname.startsWith("/admin")
            ? "admin"
            : "posts",
      );
    }
    change();
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", key);
    };
  }, [path]);
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
  }, [light]);
  const matches = posts.filter((p) =>
    [p.title, p.tag, p.intro, ...p.body]
      .join("")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <header id="top">
        <div className="wrap flex items-center justify-between">
          <Link className="logo" href="/">
            <Orbit />
            {name}
            <span>.</span>
          </Link>
          <nav className={open ? "open" : ""}>
            {Object.entries({
              "": "首页",
              posts: "文章",
              projects: "项目",
              notes: "碎碎念",
              links: "友链",
              about: "关于我",
            }).map(([id, label]) => (
              <Link
                key={id}
                className={active === id ? "active" : ""}
                onClick={() => set(false)}
                href={"/#" + (id || "top")}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="tools flex gap-4 items-center">
            <label className="font-picker" title="切换字体">
              <Type aria-hidden="true" />
              <select
                aria-label="切换字体"
                defaultValue={font}
                onChange={(e) => {
                  const value = e.target.value;
                  document.documentElement.dataset.font = value;
                  document.cookie =
                    "blog_font=" +
                    value +
                    "; Max-Age=31536000; Path=/; SameSite=Lax" +
                    (location.protocol === "https:" ? "; Secure" : "");
                }}
              >
                {Object.entries(fontOptions).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={search} aria-label="搜索文章">
              <Search />
            </button>
            <button
              aria-label="切换主题"
              onClick={() => {
                localStorage.theme = light ? "dark" : "light";
                toggle(!light);
              }}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <button
              className="mobile"
              aria-label="菜单"
              aria-expanded={open}
              onClick={() => set(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <dialog ref={modal} aria-label="搜索文章">
        <div className="flex gap-3">
          <input
            className="flex-1 min-w-0"
            placeholder="搜索标题、分类或正文"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
          <button aria-label="关闭搜索" onClick={() => modal.current?.close()}>
            <X />
          </button>
        </div>
        {matches.map((p) => (
          <Link
            onClick={() => modal.current?.close()}
            key={p.slug}
            href={"/read/" + p.slug}
          >
            {p.title}
          </Link>
        ))}
        {!matches.length && <p>没有找到相关文章，换个关键词试试。</p>}
      </dialog>
    </>
  );
}
