import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { HANDLE, POST_ID, POST_LINK } from "../config";
import { cn } from "../utils/cn";
import type { StepId } from "../hooks/useGate";
import { ArrowUpRightIcon, HeartIcon, RepeatIcon, ReplyIcon, ShareIcon, XLogo } from "./Icons";
import { Avatar } from "./ui";

interface Twttr {
  widgets: {
    createTweet: (id: string, el: HTMLElement, opts: Record<string, unknown>) => Promise<HTMLElement | undefined>;
  };
}

function loadWidgets(): Promise<Twttr> {
  const w = window as unknown as { twttr?: Twttr };
  return new Promise((resolve, reject) => {
    if (w.twttr?.widgets) return resolve(w.twttr);
    const existing = document.getElementById("twitter-wjs");
    if (existing) {
      existing.addEventListener("load", () => resolve((window as unknown as { twttr: Twttr }).twttr));
      existing.addEventListener("error", reject);
      return;
    }
    const s = document.createElement("script");
    s.id = "twitter-wjs";
    s.src = "https://platform.twitter.com/widgets.js";
    s.async = true;
    s.onload = () => resolve((window as unknown as { twttr: Twttr }).twttr);
    s.onerror = reject;
    document.body.appendChild(s);
  });
}

const HIGHLIGHT: Record<StepId, string> = {
  like: "#f91880",
  repost: "#00ba7c",
  follow: "#2997ff",
};

function Pulse({ on, color, children, className }: { on: boolean; color: string; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn("relative inline-flex items-center justify-center rounded-full p-2 transition-all duration-500", className)}
      style={on ? { color, background: `${color}22`, boxShadow: `0 0 0 1px ${color}66, 0 0 24px ${color}55` } : undefined}
    >
      {on && (
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ border: `1px solid ${color}` }}
          animate={{ scale: [1, 1.7], opacity: [0.7, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      {children}
    </span>
  );
}

function MockPost({ highlight }: { highlight: StepId | null }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-black p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <Avatar className="h-11 w-11 text-base" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[15px] font-bold text-white">{HANDLE}</p>
          <p className="truncate text-[14px] text-[#71767b]">@{HANDLE}</p>
        </div>
        <span
          className={cn(
            "relative rounded-full px-4 py-1.5 text-[13px] font-bold transition-all duration-500",
            highlight === "follow" ? "bg-[#2997ff] text-white shadow-[0_0_28px_#2997ffaa]" : "bg-white text-black",
          )}
        >
          Follow
          {highlight === "follow" && (
            <motion.span
              className="absolute inset-0 rounded-full border border-[#2997ff]"
              animate={{ scale: [1, 1.45], opacity: [0.8, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
            />
          )}
        </span>
        <XLogo className="ml-1 h-5 w-5 text-white" />
      </div>

      <div className="mt-4 space-y-3 text-[15.5px] leading-[1.5] text-[#e7e9ea]">
        <p className="font-medium text-white">20 repos to feed Claude Code first:</p>
        <p>
          <span className="text-[#71767b]">1.</span> Claude Code → Anthropic's official coding agent that runs Opus 5.6
          and builds full games autonomously
        </p>
        <p>
          <span className="text-[#71767b]">2.</span> Anthropic Skills → official reusable skill packs for 3D workflows,
          assets and game loops
        </p>
        <p className="relative text-[#e7e9ea]">
          <span className="text-[#71767b]">3.</span> MCP Servers → official Model Context Protocol catalog connecting
          Claude to local tools and pipelines
          <span className="pointer-events-none absolute inset-x-0 -bottom-1 h-14 bg-gradient-to-t from-black to-transparent" />
        </p>
        <p className="pt-1 text-[#2997ff]">Show more</p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-[#71767b]">
        <Pulse on={false} color="#2997ff">
          <ReplyIcon className="h-[18px] w-[18px]" />
        </Pulse>
        <Pulse on={highlight === "repost"} color={HIGHLIGHT.repost}>
          <RepeatIcon className="h-[18px] w-[18px]" />
        </Pulse>
        <Pulse on={highlight === "like"} color={HIGHLIGHT.like}>
          <HeartIcon className="h-[18px] w-[18px]" />
        </Pulse>
        <Pulse on={false} color="#2997ff">
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M5 20V10M12 20V4M19 20v-7" />
          </svg>
        </Pulse>
        <Pulse on={false} color="#2997ff">
          <ShareIcon className="h-[18px] w-[18px]" />
        </Pulse>
      </div>
    </div>
  );
}

export function PostCard({ highlight }: { highlight: StepId | null }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "failed">(POST_ID ? "loading" : "idle");

  useEffect(() => {
    if (!POST_ID || !hostRef.current) return;
    const host = hostRef.current;
    let cancelled = false;
    const timeout = window.setTimeout(() => setStatus((s) => (s === "loading" ? "failed" : s)), 9000);

    loadWidgets()
      .then((tw) =>
        tw.widgets.createTweet(POST_ID, host, { theme: "dark", dnt: true, conversation: "none", align: "center" }),
      )
      .then((el) => {
        if (cancelled) {
          el?.remove();
          return;
        }
        setStatus(el ? "ready" : "failed");
      })
      .catch(() => !cancelled && setStatus("failed"));

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      host.innerHTML = "";
    };
  }, []);

  const showMock = status === "idle" || status === "failed";

  return (
    <div className="relative">
      <div className="mb-4 flex items-center justify-between px-1">
        <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-white/50">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2997ff] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2997ff]" />
          </span>
          The post
        </p>
        <a
          href={POST_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-[13px] text-[#2997ff] hover:underline"
        >
          Open on X <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="relative rounded-[32px] border border-white/10 bg-white/[0.03] p-2 shadow-[0_40px_120px_-40px_rgba(41,151,255,0.35)]">
        {showMock && <MockPost highlight={highlight} />}
        {status === "loading" && (
          <div className="h-[420px] animate-pulse rounded-[28px] bg-white/[0.04]" aria-label="Loading post" />
        )}
        <div ref={hostRef} className={cn("overflow-hidden rounded-[28px] [&_iframe]:!w-full", status === "failed" && "hidden")} />
      </div>

      {highlight && status === "ready" && (
        <p className="mt-4 text-center text-[13px] text-white/50">
          Use the {highlight === "follow" ? "Follow button" : highlight === "like" ? "heart" : "repost icon"} in the window that opens.
        </p>
      )}
    </div>
  );
}
