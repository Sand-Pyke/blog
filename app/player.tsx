"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Cat, Play, Pause, SkipForward, Music2 } from "lucide-react";
import type { Item } from "./db";
export default function Player({ songs }: { songs: Item[] }) {
  const path = usePathname(),
    [idx, select] = useState(0),
    [playing, set] = useState(false),
    [pet, show] = useState(false),
    [error, warn] = useState("");
  const frame = useRef<HTMLIFrameElement>(null);
  const audio = useRef<HTMLAudioElement>(null),
    last = useRef("");
  const list = [
    ...songs,
    { title: "极光序曲", url: "/aurora.wav" },
    { title: "漂流", url: "/drift.wav" },
  ];
  const current = list[idx] || list[0];
  useEffect(() => {
    if (!path.startsWith("/admin") && last.current !== path) {
      last.current = path;
      fetch("/hit", { method: "POST", body: path }).catch(() => {});
    }
    show(localStorage.pet === "on");
  }, [path]);
  useEffect(() => {
    if (!pet || path.startsWith("/admin")) return;
    if (!document.createElement("canvas").getContext("webgl")) {
      warn("浏览器未启用 WebGL");
      show(false);
      localStorage.pet = "off";
      return;
    }
    function follow(e: PointerEvent) {
      const target = frame.current;
      if (!target) return;
      const box = target.getBoundingClientRect();
      target.contentDocument?.dispatchEvent(
        new MouseEvent("mousemove", {
          bubbles: true,
          clientX: e.clientX - box.left,
          clientY: e.clientY - box.top,
        }),
      );
    }
    window.addEventListener("pointermove", follow);
    return () => window.removeEventListener("pointermove", follow);
  }, [pet, path]);
  async function play(next = idx) {
    const a = audio.current!;
    warn("");
    select(next);
    if (a.getAttribute("src") !== list[next].url) a.src = list[next].url;
    try {
      await a.play();
    } catch {
      warn("音频无法播放，请切换曲目");
    }
  }
  function skip() {
    play((idx + 1) % list.length);
  }
  return (
    <div className="dock">
      {pet && !path.startsWith("/admin") && (
        <iframe
          ref={frame}
          title="Live2D 黑猫"
          className="catFrame"
          src="/cat.html"
        />
      )}
      <audio
        ref={audio}
        preload="none"
        onPlay={() => set(true)}
        onPause={() => set(false)}
        onEnded={skip}
      />
      <Music2 />
      <span title={current.title}>{current.title}</span>
      <button
        aria-label={playing ? "暂停" : "播放"}
        onClick={() => (playing ? audio.current?.pause() : play())}
      >
        {playing ? <Pause /> : <Play />}
      </button>
      <button aria-label="下一首" onClick={skip}>
        <SkipForward />
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step=".05"
        defaultValue="1"
        aria-label="音量"
        onChange={(e) => (audio.current!.volume = Number(e.target.value))}
      />
      {!path.startsWith("/admin") && (
        <button
          aria-label="桌面猫"
          aria-pressed={pet}
          title="显示或隐藏 Live2D 黑猫"
          onClick={() => {
            warn("");
            localStorage.pet = pet ? "off" : "on";
            show(!pet);
          }}
        >
          <Cat />
        </button>
      )}
      {error && (
        <button className="warning" onClick={() => warn("")}>
          {error}
        </button>
      )}
    </div>
  );
}
