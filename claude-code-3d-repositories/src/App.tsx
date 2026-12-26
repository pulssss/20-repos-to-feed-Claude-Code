import { useEffect } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { useGate } from "./hooks/useGate";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Marquee } from "./components/Marquee";
import { Gate } from "./components/Gate";
import { Vault } from "./components/Vault";
import { Footer } from "./components/Footer";
import { UnlockOverlay } from "./components/UnlockOverlay";

export default function App() {
  const gate = useGate();
  const { celebrating, endCelebration, unlocked } = gate;

  // Cinematic unlock: overlay plays, page jumps to the vault behind it, overlay fades away.
  useEffect(() => {
    if (!celebrating) return;
    const jump = window.setTimeout(() => {
      document.getElementById("vault")?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    }, 1900);
    const end = window.setTimeout(endCelebration, 2500);
    return () => {
      window.clearTimeout(jump);
      window.clearTimeout(end);
    };
  }, [celebrating, endCelebration]);

  return (
    <MotionConfig reducedMotion="user">
      <Nav completed={gate.completed} unlocked={unlocked} />
      <main>
        <Hero unlocked={unlocked} />
        <Marquee />
        <Gate gate={gate} />
        {unlocked && <Vault />}
      </main>
      <Footer onReset={gate.reset} />
      <AnimatePresence>{celebrating && <UnlockOverlay />}</AnimatePresence>
    </MotionConfig>
  );
}
