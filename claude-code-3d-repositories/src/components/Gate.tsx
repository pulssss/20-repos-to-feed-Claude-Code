import { useEffect, useState } from "react";
import type { ComponentType, SVGProps } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HANDLE, MIN_AWAY_SECONDS } from "../config";
import { ALL_REPOS, ownerOf } from "../data/repos";
import { STEP_ORDER } from "../hooks/useGate";
import type { GateState, Notice, Phase, StepId } from "../hooks/useGate";
import { cn } from "../utils/cn";
import { ArrowDownIcon, CheckIcon, HeartIcon, LockIcon, RepeatIcon, UnlockIcon, UserPlusIcon } from "./Icons";
import { PostCard } from "./PostCard";
import { EASE, Eyebrow, Reveal } from "./ui";

interface StepDef {
  id: StepId;
  title: string;
  desc: string;
  cta: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const STEPS: StepDef[] = [
  { id: "like", title: "Like the post", desc: "Tap the heart on my post.", cta: "Like", Icon: HeartIcon },
  { id: "repost", title: "Repost it", desc: "Share it with your followers.", cta: "Repost", Icon: RepeatIcon },
  { id: "follow", title: `Follow @${HANDLE}`, desc: "So you never miss the next drop.", cta: "Follow", Icon: UserPlusIcon },
];

function useRemaining(openedAt: number | undefined, total: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!openedAt) return;
    const i = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(i);
  }, [openedAt]);
  if (!openedAt) return total;
  return Math.min(total, Math.max(0, total - (now - openedAt) / 1000));
}

function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn("animate-spin", className)} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function StepRow({
  step,
  index,
  phase,
  openedAt,
  notice,
  onStart,
  onCancel,
}: {
  step: StepDef;
  index: number;
  phase: Phase;
  openedAt?: number;
  notice: Notice | null;
  onStart: () => void;
  onCancel: () => void;
}) {
  const remaining = useRemaining(phase === "waiting" ? openedAt : undefined, MIN_AWAY_SECONDS);
  const secs = Math.ceil(remaining);
  const { Icon } = step;

  const status =
    phase === "waiting"
      ? remaining > 0
        ? `Finish it on X · ${secs}s`
        : "Done on X? Come back to this tab."
      : phase === "verifying"
        ? "Checking with X…"
        : phase === "done"
          ? "Completed"
          : step.desc;

  return (
    <motion.li
      layout
      className={cn(
        "relative overflow-hidden rounded-[22px] border p-4 transition-colors duration-500 sm:p-5",
        phase === "locked" && "border-white/[0.06] bg-white/[0.015]",
        phase === "ready" && "border-white/20 bg-white/[0.06]",
        (phase === "waiting" || phase === "verifying") && "border-[#2997ff]/40 bg-[#2997ff]/[0.07]",
        phase === "done" && "border-emerald-400/25 bg-emerald-400/[0.05]",
      )}
    >
      <div className="flex items-center gap-4">
        {/* icon + ring */}
        <div className="relative h-12 w-12 shrink-0">
          <div
            className={cn(
              "absolute inset-[3px] flex items-center justify-center rounded-full transition-all duration-500",
              phase === "locked" && "bg-white/[0.04] text-white/30",
              phase === "ready" && "bg-white text-black",
              (phase === "waiting" || phase === "verifying") && "bg-[#2997ff]/15 text-[#2997ff]",
              phase === "done" && "bg-emerald-400 text-black",
            )}
          >
            {phase === "done" ? (
              <motion.svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease: EASE }} />
              </motion.svg>
            ) : phase === "locked" ? (
              <LockIcon className="h-[18px] w-[18px]" />
            ) : (
              <Icon className="h-[18px] w-[18px]" />
            )}
          </div>
          {phase === "waiting" && (
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" r="22" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
              <motion.circle
                cx="24"
                cy="24"
                r="22"
                stroke="#2997ff"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: MIN_AWAY_SECONDS, ease: "linear" }}
              />
            </svg>
          )}
          {phase === "verifying" && <Spinner className="absolute inset-0 h-12 w-12 text-[#2997ff]" />}
          {phase === "ready" && <span className="pulse-ring absolute inset-[3px] rounded-full" />}
        </div>

        {/* copy */}
        <div className="min-w-0 flex-1">
          <p className={cn("text-[17px] font-semibold tracking-[-0.015em]", phase === "locked" ? "text-white/40" : "text-white")}>
            <span className="mr-2 font-mono text-[12px] font-medium text-white/35">0{index + 1}</span>
            {step.title}
          </p>
          <p
            className={cn(
              "mt-0.5 text-[14px] leading-snug transition-colors",
              phase === "waiting" || phase === "verifying" ? "text-[#2997ff]" : phase === "done" ? "text-emerald-300/80" : "text-[#86868b]",
              phase === "locked" && "text-white/25",
            )}
          >
            {status}
          </p>
        </div>

        {/* action */}
        <div className="shrink-0">
          {phase === "ready" && (
            <button
              onClick={onStart}
              className="rounded-full bg-white px-5 py-2.5 text-[14px] font-semibold text-black transition-all hover:scale-[1.04] hover:bg-white/90 active:scale-95"
            >
              {step.cta}
            </button>
          )}
          {phase === "waiting" && (
            <button onClick={onCancel} className="rounded-full px-3 py-2 text-[13px] text-white/50 transition-colors hover:text-white">
              Cancel
            </button>
          )}
          {phase === "verifying" && <span className="text-[13px] text-white/50">Verifying</span>}
          {phase === "done" && <CheckIcon className="h-5 w-5 text-emerald-400" />}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {notice && notice.id === step.id && phase === "ready" && (
          <motion.p
            key={notice.key}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <span className="animate-shake mt-3 block rounded-xl bg-amber-400/10 px-3.5 py-2.5 text-[13px] leading-snug text-amber-200">
              {notice.msg}
            </span>
          </motion.p>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

function VaultTiles({ completed, unlocked }: { completed: number; unlocked: boolean }) {
  const lit = Math.round((completed / STEP_ORDER.length) * ALL_REPOS.length);
  return (
    <div className="mt-20">
      <div className="mb-5 flex items-end justify-between px-1">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-white/50">The vault</p>
          <p className="mt-1 text-[15px] text-[#86868b]">
            {unlocked ? "20 of 20 repos unlocked" : `${lit} of 20 repos charged`}
          </p>
        </div>
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium",
            unlocked ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : "border-white/10 text-white/50",
          )}
        >
          {unlocked ? <UnlockIcon className="h-3.5 w-3.5" /> : <LockIcon className="h-3.5 w-3.5" />}
          {unlocked ? "Open" : "Locked"}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-10 sm:gap-3">
        {ALL_REPOS.map((r, i) => {
          const on = i < lit;
          return (
            <motion.div
              key={r.rank}
              initial={false}
              animate={unlocked ? { rotateY: 360 } : { rotateY: 0 }}
              transition={{ duration: 0.9, delay: unlocked ? i * 0.045 : 0, ease: EASE }}
              className={cn(
                "relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border transition-all duration-700",
                unlocked
                  ? "border-emerald-400/30 bg-emerald-400/10"
                  : on
                    ? "border-[#2997ff]/40 bg-[#2997ff]/10 shadow-[0_0_30px_-8px_rgba(41,151,255,0.7)]"
                    : "border-white/[0.07] bg-white/[0.02]",
              )}
              style={{ transitionDelay: on && !unlocked ? `${i * 30}ms` : "0ms" }}
            >
              {unlocked ? (
                <>
                  <CheckIcon className="h-5 w-5 text-emerald-300" />
                  <img
                    src={`https://github.com/${ownerOf(r.url)}.png?size=96`}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-90"
                    onError={(e) => (e.currentTarget.style.display = "none")}
                  />
                </>
              ) : (
                <LockIcon className={cn("h-4 w-4 transition-colors duration-700", on ? "text-[#2997ff]" : "text-white/20")} />
              )}
              <span
                className={cn(
                  "absolute bottom-1 left-1.5 font-mono text-[9px]",
                  unlocked ? "rounded bg-black/60 px-1 text-white/80" : "text-white/25",
                )}
              >
                {String(r.rank).padStart(2, "0")}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function Gate({ gate }: { gate: GateState }) {
  const { unlocked, completed, active, notice, phaseOf, start, cancel } = gate;
  const highlight = unlocked ? null : (active?.id ?? STEP_ORDER.find((id) => phaseOf(id) === "ready") ?? null);

  return (
    <section id="unlock" className="relative px-5 py-28 md:px-6 md:py-40">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-3xl text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={unlocked ? "open" : "closed"}
              initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, filter: "blur(8px)" }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <Eyebrow color={unlocked ? "#34d399" : undefined}>{unlocked ? "Access granted" : "Unlock"}</Eyebrow>
              <h2 className="mt-4 text-balance text-[clamp(2.2rem,6vw,4.75rem)] font-semibold leading-[1.04] tracking-[-0.04em]">
                <span className="bg-gradient-to-b from-white to-white/55 bg-clip-text text-transparent">
                  {unlocked ? "You're in." : "Three taps. Twenty repos."}
                </span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-balance text-[clamp(1rem,1.8vw,1.35rem)] leading-snug text-[#a1a1a6]">
                {unlocked
                  ? "Thanks for the support. The full vault is right below."
                  : `Like and repost my post, then follow @${HANDLE}. It takes about 30 seconds.`}
              </p>
            </motion.div>
          </AnimatePresence>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <Reveal>
            <div className="rounded-[32px] border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.015] p-3 backdrop-blur-xl sm:p-4">
              <div className="px-3 pb-4 pt-3 sm:px-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold uppercase tracking-[0.18em] text-white/50">
                    {unlocked ? "All steps complete" : `Step ${Math.min(completed + 1, 3)} of 3`}
                  </span>
                  <span className="tabular-nums text-white/40">{completed}/3</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {STEP_ORDER.map((id, i) => (
                    <div key={id} className="h-1 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-[#2997ff] to-[#34d399]"
                        initial={false}
                        animate={{ width: i < completed ? "100%" : "0%" }}
                        transition={{ duration: 0.9, ease: EASE }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <ul className="space-y-2.5">
                {STEPS.map((s, i) => (
                  <StepRow
                    key={s.id}
                    step={s}
                    index={i}
                    phase={phaseOf(s.id)}
                    openedAt={active?.id === s.id ? active.openedAt : undefined}
                    notice={notice}
                    onStart={() => start(s.id)}
                    onCancel={cancel}
                  />
                ))}
              </ul>

              <div className="px-3 pb-2 pt-4 sm:px-4">
                {unlocked ? (
                  <a
                    href="#vault"
                    className="flex items-center justify-center gap-2 rounded-full bg-[#0071e3] py-3.5 text-[16px] font-medium text-white transition-colors hover:bg-[#0077ed]"
                  >
                    Open the vault <ArrowDownIcon className="h-4 w-4" />
                  </a>
                ) : (
                  <p className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-white/40">
                    <LockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Steps unlock in order. We check that you actually visit X and stay for a few seconds — close the
                    window too early and the step won't count.
                  </p>
                )}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <PostCard highlight={highlight} />
          </Reveal>
        </div>

        <Reveal>
          <VaultTiles completed={completed} unlocked={unlocked} />
        </Reveal>
      </div>
    </section>
  );
}
