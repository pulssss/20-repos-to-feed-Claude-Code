import { motion } from "framer-motion";
import { HANDLE, PROFILE_URL } from "../config";
import { cn } from "../utils/cn";
import { LockIcon, XLogo } from "./Icons";
import { Avatar } from "./ui";

export function Nav({ completed, unlocked }: { completed: number; unlocked: boolean }) {
  return (
    <motion.header
      initial={{ y: -48, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-black/60 backdrop-blur-2xl backdrop-saturate-150"
    >
      <nav className="mx-auto flex h-12 max-w-6xl items-center justify-between px-5 md:px-6">
        <a href="#top" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-white">
          <Avatar className="h-6 w-6 text-[11px]" />
          {HANDLE}
        </a>

        <div className="hidden items-center gap-8 text-[12px] text-white/70 md:flex">
          <a href="#unlock" className="transition-colors hover:text-white">
            Unlock
          </a>
          <a
            href={unlocked ? "#vault" : "#unlock"}
            className={cn("flex items-center gap-1.5 transition-colors hover:text-white", !unlocked && "text-white/40")}
          >
            The stack
            {!unlocked && <LockIcon className="h-3 w-3" />}
          </a>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="#unlock"
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors",
              unlocked
                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                : "border-white/15 bg-white/[0.04] text-white/80 hover:bg-white/10",
            )}
          >
            {unlocked ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                Unlocked
              </>
            ) : (
              <>
                <LockIcon className="h-3 w-3" />
                <span className="tabular-nums">{completed}/3</span>
              </>
            )}
          </a>
          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[12px] font-semibold text-black transition-opacity hover:opacity-85 sm:flex"
          >
            <XLogo className="h-3 w-3" />
            Follow
          </a>
        </div>
      </nav>
    </motion.header>
  );
}
