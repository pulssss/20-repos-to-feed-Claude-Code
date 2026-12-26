import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { HANDLE, PROFILE_URL } from "../config";
import { ALL_REPOS, TOTAL_STARS_K } from "../data/repos";
import { ArrowDownIcon, ChevronRightIcon } from "./Icons";
import { Avatar, EASE } from "./ui";

const line = {
  hidden: { opacity: 0, y: 48, filter: "blur(14px)" },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1.2, delay: 0.25 + i * 0.18, ease: EASE },
  }),
};

export function Hero({ unlocked }: { unlocked: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);

  return (
    <section
      id="top"
      ref={ref}
      className="grain relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 pb-20 pt-28 text-center"
    >
      {/* ambient light */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-[-12%] h-[75vh] w-[110vw] max-w-[1400px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(41,151,255,0.22),transparent)] blur-3xl" />
        <div className="animate-drift-a absolute left-[8%] top-[28%] h-[46vh] w-[46vh] rounded-full bg-[radial-gradient(closest-side,rgba(191,90,242,0.18),transparent)] blur-3xl" />
        <div className="animate-drift-b absolute right-[6%] top-[38%] h-[52vh] w-[52vh] rounded-full bg-[radial-gradient(closest-side,rgba(255,106,136,0.12),transparent)] blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black to-transparent" />
      </div>

      <motion.div style={{ y, opacity, scale }} className="relative z-10 flex max-w-5xl flex-col items-center">
        <motion.a
          href={PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
          className="mb-9 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] py-1.5 pl-1.5 pr-4 text-[13px] text-white/80 backdrop-blur-xl transition-colors hover:bg-white/[0.08]"
        >
          <Avatar className="h-6 w-6 text-[11px]" />
          <span className="font-medium text-white">@{HANDLE}</span>
          <span className="h-3 w-px bg-white/20" />
          <span>Free access</span>
        </motion.a>

        <h1 className="text-[clamp(2.7rem,8.4vw,7.4rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
          <motion.span
            custom={0}
            variants={line}
            initial="hidden"
            animate="show"
            className="block bg-gradient-to-b from-white via-white to-white/50 bg-clip-text pb-[0.06em] text-transparent"
          >
            20 repos to feed
          </motion.span>
          <motion.span
            custom={1}
            variants={line}
            initial="hidden"
            animate="show"
            className="text-shimmer block bg-[linear-gradient(90deg,#2997ff,#bf5af2,#ff6a88,#bf5af2,#2997ff)] bg-clip-text pb-[0.1em] text-transparent"
          >
            Claude Code first.
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.75, ease: EASE }}
          className="mt-8 max-w-2xl text-balance text-[clamp(1.05rem,2vw,1.5rem)] font-normal leading-snug tracking-[-0.01em] text-[#a1a1a6]"
        >
          The exact stack for building full 3D games with an autonomous coding agent.{" "}
          <span className="text-white">Engines, MCP bridges, physics, VFX, audio and auto-playtest.</span>
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.9, ease: EASE }}
          className="mt-11 flex flex-col items-center gap-4 sm:flex-row sm:gap-7"
        >
          <a
            href={unlocked ? "#vault" : "#unlock"}
            className="group inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-7 py-3.5 text-[17px] font-medium text-white shadow-[0_8px_40px_-8px_rgba(0,113,227,0.8)] transition-all hover:bg-[#0077ed] hover:shadow-[0_8px_60px_-6px_rgba(0,113,227,0.95)] active:scale-[0.98]"
          >
            {unlocked ? "Open the vault" : "Unlock the stack"}
            <ArrowDownIcon className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          </a>
          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 text-[17px] text-[#2997ff] transition-colors hover:underline"
          >
            Follow @{HANDLE}
            <ChevronRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </motion.div>
      </motion.div>

      <motion.dl
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 1.1, ease: EASE }}
        className="relative z-10 mt-20 grid w-full max-w-3xl grid-cols-3 divide-x divide-white/10 text-center"
      >
        {[
          { v: String(ALL_REPOS.length), l: "Handpicked repos" },
          { v: `${(TOTAL_STARS_K / 1000).toFixed(2)}M`, l: "Combined GitHub stars" },
          { v: "3", l: "Taps to unlock" },
        ].map((s) => (
          <div key={s.l} className="px-2 sm:px-6">
            <dt className="text-[clamp(1.6rem,4vw,2.8rem)] font-semibold tracking-[-0.03em] text-white tabular-nums">
              {s.v}
            </dt>
            <dd className="mt-1 text-[12px] text-[#86868b] sm:text-sm">{s.l}</dd>
          </div>
        ))}
      </motion.dl>
    </section>
  );
}
