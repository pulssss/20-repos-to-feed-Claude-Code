import type { ReactNode } from "react";
import { useState } from "react";
import { motion } from "framer-motion";
import { AVATAR_URL, HANDLE } from "../config";
import { cn } from "../utils/cn";

export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Reveal({
  children,
  delay = 0,
  y = 32,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function Eyebrow({ children, color, className }: { children: ReactNode; color?: string; className?: string }) {
  return (
    <p
      className={cn("text-[13px] font-semibold uppercase tracking-[0.18em] text-[#2997ff]", className)}
      style={color ? { color } : undefined}
    >
      {children}
    </p>
  );
}

export function Avatar({ className }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#2c2c30] to-[#0b0b0c] font-semibold uppercase text-white ring-1 ring-white/15",
        className,
      )}
    >
      {HANDLE[0]}
      {!failed && (
        <img
          src={AVATAR_URL}
          alt={`@${HANDLE}`}
          className="absolute inset-0 h-full w-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
