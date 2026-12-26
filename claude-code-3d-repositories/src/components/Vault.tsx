import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import { animate, motion, useInView } from "framer-motion";
import { ALL_REPOS, CHAPTERS, TOTAL_STARS_K, buildClaudePrompt, buildLinksText, formatStars, ownerOf, slugOf } from "../data/repos";
import type { Chapter, Repo, Span } from "../data/repos";
import { cn } from "../utils/cn";
import { ArrowUpRightIcon, CheckIcon, CopyIcon, GithubIcon, StarIcon, TerminalIcon } from "./Icons";
import { EASE, Eyebrow, Reveal } from "./ui";

/* ───────────── helpers ───────────── */
function CountUp({ to, decimals = 1, suffix = "", duration = 1.8 }: { to: number; decimals?: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration, ease: EASE, onUpdate: setV });
    return () => c.stop();
  }, [inView, to, duration]);
  return (
    <span ref={ref} className="tabular-nums">
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
}

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(key);
    window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000);
  };
  return { copied, copy };
}

const SPAN_CLASS: Record<Span, string> = {
  full: "md:col-span-2 lg:col-span-6",
  wide: "lg:col-span-4",
  half: "lg:col-span-3",
  third: "lg:col-span-2",
};

/* ───────────── repo card ───────────── */
function RepoCard({ repo, accent, i, mdFull }: { repo: Repo; accent: string; i: number; mdFull: boolean }) {
  const [imgOk, setImgOk] = useState(true);
  const big = repo.span === "full" || repo.span === "wide";
  const owner = ownerOf(repo.url);

  const onMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      onMouseMove={onMove}
      initial={{ opacity: 0, y: 44, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -6 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease: EASE }}
      style={{ "--accent": accent } as CSSProperties}
      className={cn(
        "group relative isolate flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[30px] border border-white/10 bg-[#0b0b0d] p-6 outline-none transition-colors duration-500 hover:border-white/25 focus-visible:border-white/40 sm:p-8",
        big && "lg:min-h-[330px]",
        repo.span === "full" && "lg:min-h-[360px]",
        SPAN_CLASS[repo.span],
        mdFull && "md:col-span-2",
      )}
    >
      {/* top light + cursor spotlight */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        style={{ background: `radial-gradient(120% 70% at 0% 0%, color-mix(in srgb, ${accent} 16%, transparent), transparent 60%)` }}
      />
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 0%), color-mix(in srgb, ${accent} 24%, transparent), transparent 62%)` }}
      />

      {/* outlined rank number */}
      <span
        className="pointer-events-none absolute -bottom-8 -right-3 -z-10 select-none text-[clamp(120px,16vw,200px)] font-semibold leading-none tracking-[-0.06em] text-transparent transition-all duration-700 group-hover:-translate-y-2"
        style={{ WebkitTextStroke: "1px rgba(255,255,255,0.08)" }}
        aria-hidden="true"
      >
        {String(repo.rank).padStart(2, "0")}
      </span>

      {/* header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/[0.06] ring-1 ring-white/10">
            <GithubIcon className="h-4 w-4 text-white/50" />
            {imgOk && (
              <img
                src={`https://github.com/${owner}.png?size=96`}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
                onError={() => setImgOk(false)}
              />
            )}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: accent }}>
              {String(repo.rank).padStart(2, "0")} · {repo.role}
            </span>
            <span className="mt-1 block truncate font-mono text-[12.5px] text-white/45">{slugOf(repo.url)}</span>
          </span>
        </div>

        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur-md">
          <StarIcon className="h-3.5 w-3.5 text-[#ffd60a]" />
          <span className="tabular-nums">{formatStars(repo.stars)}</span>
        </span>
      </div>

      {/* Claude Code gets a little terminal */}
      {repo.span === "full" && (
        <div className="my-8 hidden max-w-[420px] rounded-2xl border border-white/10 bg-black/70 p-4 font-mono text-[12.5px] leading-6 text-[#a1a1a6] shadow-2xl backdrop-blur md:absolute md:right-10 md:top-1/2 md:my-0 md:block md:-translate-y-1/2 lg:w-[400px]">
          <div className="mb-3 flex gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <p>
            <span className="text-[#2997ff]">$</span> claude
          </p>
          <p className="text-white">&gt; build me a 3D racing game</p>
          <p className="text-emerald-400">✓ scene · physics · audio ready</p>
          <p>
            … playtesting in Chrome <span className="cursor-blink text-white">▍</span>
          </p>
        </div>
      )}

      {/* footer */}
      <div className="mt-14 flex items-end justify-between gap-6">
        <div className={cn("min-w-0", repo.span === "full" && "md:max-w-[46%]")}>
          <h4
            className={cn(
              "font-semibold leading-[1.05] tracking-[-0.035em] text-white",
              repo.span === "full" ? "text-4xl sm:text-5xl lg:text-6xl" : big ? "text-3xl sm:text-4xl lg:text-5xl" : "text-3xl sm:text-[34px]",
            )}
          >
            {repo.name}
          </h4>
          <p className={cn("mt-3 text-[15.5px] leading-snug text-[#a1a1a6]", big ? "max-w-md" : "max-w-xs")}>{repo.blurb}</p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/10 transition-all duration-500 group-hover:rotate-0 group-hover:bg-white group-hover:text-black">
          <ArrowUpRightIcon className="h-[18px] w-[18px] transition-transform duration-500 group-hover:scale-110" />
        </span>
      </div>
    </motion.a>
  );
}

/* ───────────── chapter ───────────── */
function ChapterBlock({ chapter }: { chapter: Chapter }) {
  const nonFull = chapter.repos.filter((r) => r.span !== "full").length;
  const first = chapter.repos[0].rank;
  const last = chapter.repos[chapter.repos.length - 1].rank;
  return (
    <section id={`chapter-${chapter.id}`} className="pt-24 md:pt-36">
      <Reveal className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <Eyebrow color={chapter.accent}>{chapter.eyebrow}</Eyebrow>
          <h3 className="mt-4 text-[clamp(2.2rem,5.6vw,4.4rem)] font-semibold leading-[1.04] tracking-[-0.04em]">
            <span className="bg-gradient-to-b from-white to-white/55 bg-clip-text text-transparent">{chapter.title}</span>
          </h3>
          <p className="mt-4 text-[clamp(1rem,1.7vw,1.3rem)] leading-snug text-[#a1a1a6]">{chapter.subtitle}</p>
        </div>
        <span className="shrink-0 font-mono text-[13px] text-white/40">
          Repos {String(first).padStart(2, "0")} — {String(last).padStart(2, "0")}
        </span>
      </Reveal>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-6">
        {chapter.repos.map((r, i) => (
          <RepoCard
            key={r.rank}
            repo={r}
            accent={chapter.accent}
            i={i}
            mdFull={i === chapter.repos.length - 1 && nonFull % 2 === 1 && r.span !== "full"}
          />
        ))}
      </div>
    </section>
  );
}

/* ───────────── vault ───────────── */
export function Vault() {
  const { copied, copy } = useCopy();

  return (
    <section id="vault" className="relative px-5 pb-32 md:px-6">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(55%_50%_at_50%_30%,rgba(52,211,153,0.10),transparent)]"
        style={{
          maskImage: "linear-gradient(to bottom, transparent, #000 35%, #000 55%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 35%, #000 55%, transparent)",
        }}
      />

      <div className="relative mx-auto max-w-6xl">
        {/* header */}
        <div className="pt-8 text-center md:pt-16">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1.5 text-[13px] font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
              Vault unlocked
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-7 text-[clamp(3rem,10vw,8.5rem)] font-semibold leading-[0.98] tracking-[-0.05em]">
              <span className="bg-gradient-to-b from-white via-white to-white/40 bg-clip-text pb-[0.08em] text-transparent">
                The stack.
              </span>
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-[clamp(1.05rem,2vw,1.5rem)] leading-snug text-[#a1a1a6]">
              Twenty repos, four chapters. Feed them to Claude Code in this order and let it build.
            </p>
          </Reveal>

          <Reveal delay={0.24} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={() => copy("prompt", buildClaudePrompt())}
              className="inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-black transition-all hover:scale-[1.03] active:scale-95"
            >
              {copied === "prompt" ? <CheckIcon className="h-4 w-4 text-emerald-600" /> : <TerminalIcon className="h-4 w-4" />}
              {copied === "prompt" ? "Copied — paste into Claude Code" : "Copy Claude Code prompt"}
            </button>
            <button
              onClick={() => copy("links", buildLinksText())}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3.5 text-[15px] font-medium text-white backdrop-blur-xl transition-colors hover:bg-white/10"
            >
              {copied === "links" ? <CheckIcon className="h-4 w-4 text-emerald-400" /> : <CopyIcon className="h-4 w-4" />}
              {copied === "links" ? "Links copied" : "Copy all 20 links"}
            </button>
          </Reveal>

          <Reveal delay={0.3} className="mx-auto mt-16 grid max-w-3xl grid-cols-3 divide-x divide-white/10">
            {[
              { node: <CountUp to={ALL_REPOS.length} decimals={0} />, label: "Repos" },
              { node: <CountUp to={TOTAL_STARS_K / 1000} decimals={2} suffix="M" />, label: "Combined stars" },
              { node: <CountUp to={CHAPTERS.length} decimals={0} />, label: "Chapters" },
            ].map((s) => (
              <div key={s.label} className="px-2 sm:px-6">
                <p className="text-[clamp(1.8rem,4.5vw,3.4rem)] font-semibold tracking-[-0.035em] text-white">{s.node}</p>
                <p className="mt-1 text-[12px] text-[#86868b] sm:text-sm">{s.label}</p>
              </div>
            ))}
          </Reveal>
        </div>

        {/* sticky chapter nav */}
        <div className="sticky top-[60px] z-30 mt-20 flex justify-center">
          <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-black/80 p-1 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.9)] backdrop-blur-2xl [scrollbar-width:none]">
            {CHAPTERS.map((c) => (
              <a
                key={c.id}
                href={`#chapter-${c.id}`}
                className="flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.accent }} />
                {c.nav}
              </a>
            ))}
          </div>
        </div>

        {CHAPTERS.map((c) => (
          <ChapterBlock key={c.id} chapter={c} />
        ))}

        <Reveal className="mt-32 text-center">
          <p className="text-[clamp(1.6rem,3.6vw,2.8rem)] font-semibold tracking-[-0.03em] text-white/90">
            Now go build something unreal.
          </p>
          <p className="mt-3 text-[#86868b]">Found it useful? A quick share helps more than you think.</p>
        </Reveal>
      </div>
    </section>
  );
}
