import "./style.css";
import "@fontsource-variable/nunito";
import "@fontsource-variable/jetbrains-mono";
import "lxgw-wenkai-webfont/lxgwwenkai-regular.css";
import "@fontsource/noto-serif-sc/400.css";
import "@fontsource/huninn/400.css";
import { cookies } from "next/headers";
import { fontOptions } from "./fonts";
import "./studio.css";
import Header from "./header";
import Player from "./player";
import Link from "next/link";
import { publicEntries } from "./db";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const site = (await publicEntries()).find((e) => e.slug === "profile")!;
  return {
    title: {
      default: [site.title, site.intro].filter(Boolean).join(" · "),
      template: "%s | " + site.title,
    },
    description: site.body.join(" ").slice(0, 150),
  };
}
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const saved = (await cookies()).get("blog_font")?.value;
  const font = saved && Object.hasOwn(fontOptions, saved) ? saved : "wenkai";
  const items = await publicEntries(),
    name = items.find((e) => e.slug === "profile")!.title;
  return (
    <html lang="zh-CN" data-font={font}>
      <body>
        <Header
          font={font}
          name={name}
          posts={items.filter((e) => e.kind === "文章")}
        />
        {children}
        <footer className="wrap">
          © 2026 {name}
          <Link href="/admin">管理中心</Link>
          <a href="#top">回到顶部 ↑</a>
        </footer>
        <Player songs={items.filter((e) => e.kind === "音乐")} />
      </body>
    </html>
  );
}
