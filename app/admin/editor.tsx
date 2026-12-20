"use client";
import type { Entry } from "@prisma/client";
import { manage } from "../actions";
import Markdown from "react-markdown";
import { useState } from "react";
export default function Editor({
  item,
  kind,
  date,
}: {
  item?: Entry;
  kind: string;
  date: string;
}) {
  const [busy, waiting] = useState(false),
    [status, notice] = useState("");
  const [body, set] = useState(item?.body || ""),
    [preview, show] = useState(false);
  const article = kind === "文章",
    profile = kind === "站点";
  return (
    <section id="editor" className="panel">
      <h2>
        {item ? "编辑" : "新建"}
        {kind}
      </h2>
      <form action={manage}>
        <input type="hidden" name="slug" value={item?.slug || ""} />
        <input type="hidden" name="kind" value={kind} />
        <label>
          {profile ? "昵称" : kind === "碎碎念" ? "内容" : "标题"}
          <input required name="title" defaultValue={item?.title} />
        </label>
        {!profile && (
          <label>
            日期
            <input
              type="date"
              name="date"
              defaultValue={(item?.date || date).replaceAll(".", "-")}
            />
          </label>
        )}
        {article && (
          <label>
            分类
            <input name="tag" defaultValue={item?.tag} placeholder="随笔" />
          </label>
        )}
        {kind !== "碎碎念" && (
          <label>
            {profile ? "首页标语" : "简介"}
            <input name="intro" defaultValue={item?.intro} />
          </label>
        )}
        {(profile || article) && (
          <>
            <label>
              {profile ? "关于我" : "正文 · Markdown"}
              <textarea
                rows={12}
                name="body"
                value={body}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            {article && (
              <>
                <button type="button" onClick={() => show(!preview)}>
                  {preview ? "关闭预览" : "预览正文"}
                </button>
                {preview && (
                  <div className="prose">
                    <Markdown>{body}</Markdown>
                  </div>
                )}
              </>
            )}
          </>
        )}
        {(article || kind === "相册" || profile) && (
          <label>
            {profile
              ? "首页背景图片路径（留空使用默认）"
              : "封面 · night / sunset / replay 或图片地址"}
            <input
              name={profile ? "url" : "cover"}
              defaultValue={profile ? item?.url : item?.cover || "night"}
            />
          </label>
        )}
        {!article &&
          !profile &&
          ["音乐", "项目", "游戏", "友链"].includes(kind) && (
            <label>
              {kind === "音乐"
                ? "音频链接或本地路径，如 /music/song.mp3"
                : "访问链接"}
              <input
                required={["音乐", "友链"].includes(kind)}
                name="url"
                defaultValue={item?.url}
              />
            </label>
          )}
        {!profile && (
          <label>
            <input type="checkbox" name="live" defaultChecked={item?.live} />{" "}
            公开发布
          </label>
        )}
        {(article || profile || kind === "音乐" || kind === "相册") && (
          <label>
            上传
            {kind === "音乐" ? "音频（MP3、WAV）" : "图片（PNG、JPG、WebP）"} ·
            最大 25 MB，上传后可通过链接公开访问
            <input
              type="file"
              disabled={busy}
              accept={kind === "音乐" ? ".mp3,.wav" : ".png,.jpg,.jpeg,.webp"}
              onChange={async (e) => {
                const file = e.target.files?.[0],
                  form = e.target.form;
                if (!file || !form) return;
                if (file.size > 25 * 1024 * 1024) {
                  notice("文件超过 25 MB");
                  return;
                }
                waiting(true);
                notice("正在上传…");
                try {
                  const r = await fetch("/admin/upload", {
                    method: "POST",
                    body: file,
                  });
                  if (!r.ok) throw Error();
                  const input = form.elements.namedItem(
                    profile || kind === "音乐" ? "url" : "cover",
                  ) as HTMLInputElement;
                  input.value = (await r.json()).url;
                  notice("上传完成，保存后生效。");
                } catch {
                  notice("上传失败，请检查文件格式和登录状态。");
                } finally {
                  waiting(false);
                }
              }}
            />
            {status}
          </label>
        )}
        <button disabled={busy}>保存{kind}</button>
      </form>
      {item && !profile && (
        <form className="row" action={manage}>
          <input type="hidden" name="slug" value={item.slug} />
          <label>
            <input type="checkbox" required name="confirm" />{" "}
            确认删除此内容及关联评论
          </label>
          <button name="op" value="delete">
            永久删除
          </button>
        </form>
      )}
    </section>
  );
}
