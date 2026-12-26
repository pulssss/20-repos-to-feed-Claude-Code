import { motion } from "framer-motion";
import { ALL_REPOS } from "../data/repos";
import { UnlockIcon } from "./Icons";
import { EASE } from "./ui";

export function UnlockOverlay() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      {/* expanding light */}
      <motion.div
        className="absolute h-[60vmin] w-[60vmin] rounded-full bg-[radial-gradient(closest-side,rgba(52,211,153,0.55),rgba(41,151,255,0.25)_55%,transparent)] blur-2xl"
        initial={{ scale: 0.2, opacity: 0 }}
        animate={{ scale: [0.2, 1.6, 2.4], opacity: [0, 1, 0.55] }}
        transition={{ duration: 2.2, ease: EASE }}
      />
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute h-[34vmin] w-[34vmin] rounded-full border border-white/40"
          initial={{ scale: 0.3, opacity: 0.9 }}
          animate={{ scale: 3.6, opacity: 0 }}
          transition={{ duration: 2, delay: 0.15 + i * 0.28, ease: "easeOut" }}
        />
      ))}

      <div className="relative flex flex-col items-center px-6 text-center">
        <motion.div
          initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
          className="flex h-24 w-24 items-center justify-center rounded-[28px] border border-white/20 bg-white/10 text-white shadow-[0_0_80px_rgba(52,211,153,0.5)] backdrop-blur-xl"
        >
          <UnlockIcon className="h-11 w-11" />
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 30, filter: "blur(14px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, delay: 0.35, ease: EASE }}
          className="mt-8 bg-gradient-to-b from-white to-white/50 bg-clip-text pb-2 text-[clamp(2.6rem,9vw,6.5rem)] font-semibold leading-none tracking-[-0.05em] text-transparent"
        >
          Access granted.
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
          className="mt-4 text-[clamp(1rem,2vw,1.4rem)] text-[#a1a1a6]"
        >
          {ALL_REPOS.length} repos unlocked.
        </motion.p>
      </div>
    </motion.div>
  );
}
