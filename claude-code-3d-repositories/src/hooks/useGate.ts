import { useCallback, useEffect, useRef, useState } from "react";
import { HANDLE, INTENT, MIN_AWAY_SECONDS, STORAGE_KEY } from "../config";

export type StepId = "like" | "repost" | "follow";
export const STEP_ORDER: StepId[] = ["like", "repost", "follow"];
export type Phase = "locked" | "ready" | "waiting" | "verifying" | "done";

type Done = Partial<Record<StepId, number>>;
interface Active {
  id: StepId;
  phase: "waiting" | "verifying";
  openedAt: number;
}
export interface Notice {
  id: StepId;
  msg: string;
  key: number;
}

/* ───────────── tamper-resistant persistence ───────────── */
function hash(input: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

const sign = (d: Done) => hash(`${STEP_ORDER.map((id) => d[id] ?? 0).join("|")}|${HANDLE}|vx-gate`);

function load(): Done {
  if (typeof window === "undefined") return {};
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has("reset")) {
      localStorage.removeItem(STORAGE_KEY);
      params.delete("reset");
      const qs = params.toString();
      window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash);
      return {};
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { t?: Done; s?: string };
    if (!parsed.t || parsed.s !== sign(parsed.t)) return {};

    // Steps must exist in order and be spaced out like a real human run.
    const out: Done = {};
    let prev = 0;
    for (const id of STEP_ORDER) {
      const v = parsed.t[id];
      if (!v) break;
      if (prev && v - prev < 4000) return {};
      out[id] = v;
      prev = v;
    }
    return out;
  } catch {
    return {};
  }
}

const MESSAGES = {
  blocked: "Your browser blocked the window. Allow pop-ups for this site and try again.",
  early: "That was quick — we didn't catch it. Finish the action on X and stay a few seconds.",
};

export function useGate() {
  const [done, setDone] = useState<Done>(load);
  const [active, setActive] = useState<Active | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [celebrating, setCelebrating] = useState(false);

  const awayRef = useRef(false);
  const openedAtRef = useRef(0);
  const popupRef = useRef<Window | null>(null);

  // Persist progress (signed).
  useEffect(() => {
    if (!Object.keys(done).length) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ t: done, s: sign(done) }));
    } catch {
      /* storage unavailable */
    }
  }, [done]);

  const closePopup = () => {
    try {
      popupRef.current?.close();
    } catch {
      /* ignore */
    }
    popupRef.current = null;
  };

  const start = useCallback(
    (id: StepId) => {
      if (active || done[id]) return;
      const idx = STEP_ORDER.indexOf(id);
      if (idx > 0 && !done[STEP_ORDER[idx - 1]]) return;

      const w = 620;
      const h = 760;
      const left = Math.max(0, window.screenX + (window.outerWidth - w) / 2);
      const top = Math.max(0, window.screenY + (window.outerHeight - h) / 2);
      let popup = window.open(INTENT[id], `vx_${id}`, `popup=yes,width=${w},height=${h},left=${left},top=${top}`);
      if (!popup) popup = window.open(INTENT[id], "_blank");
      if (!popup) {
        setNotice({ id, msg: MESSAGES.blocked, key: Date.now() });
        return;
      }
      popupRef.current = popup;
      awayRef.current = false;
      openedAtRef.current = Date.now();
      setNotice(null);
      setActive({ id, phase: "waiting", openedAt: openedAtRef.current });
    },
    [active, done],
  );

  const cancel = useCallback(() => {
    closePopup();
    setActive(null);
  }, []);

  /* While waiting: the visitor MUST leave this page, spend the minimum time on X and come back. */
  useEffect(() => {
    if (!active || active.phase !== "waiting") return;
    const id = active.id;

    const evaluate = () => {
      if (!awayRef.current || document.hidden) return;
      const elapsed = Date.now() - openedAtRef.current;
      if (elapsed < 1200) return; // ignore focus jitter right after opening
      if (elapsed < MIN_AWAY_SECONDS * 1000) {
        closePopup();
        setActive(null);
        setNotice({ id, msg: MESSAGES.early, key: Date.now() });
        return;
      }
      closePopup();
      setActive({ id, phase: "verifying", openedAt: openedAtRef.current });
    };

    const onBlur = () => {
      awayRef.current = true;
    };
    const onVisibility = () => {
      if (document.hidden) awayRef.current = true;
      else evaluate();
    };

    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", evaluate);
    document.addEventListener("visibilitychange", onVisibility);
    const poll = window.setInterval(() => {
      const p = popupRef.current;
      if (p && p.closed) {
        popupRef.current = null;
        awayRef.current = true;
        evaluate();
      }
    }, 350);

    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", evaluate);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(poll);
    };
  }, [active]);

  /* Short "verifying" beat, then the step is committed. */
  useEffect(() => {
    if (!active || active.phase !== "verifying") return;
    const id = active.id;
    const t = window.setTimeout(() => {
      setActive(null);
      setDone((prev) => ({ ...prev, [id]: Date.now() }));
      if (id === STEP_ORDER[STEP_ORDER.length - 1]) setCelebrating(true);
    }, 2000);
    return () => window.clearTimeout(t);
  }, [active]);

  const phaseOf = (id: StepId): Phase => {
    if (done[id]) return "done";
    if (active?.id === id) return active.phase;
    const idx = STEP_ORDER.indexOf(id);
    const prevDone = idx === 0 || !!done[STEP_ORDER[idx - 1]];
    return prevDone && !active ? "ready" : "locked";
  };

  const reset = useCallback(() => {
    closePopup();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setDone({});
    setActive(null);
    setNotice(null);
    setCelebrating(false);
  }, []);

  const endCelebration = useCallback(() => setCelebrating(false), []);

  const completed = STEP_ORDER.filter((id) => done[id]).length;

  return {
    phaseOf,
    start,
    cancel,
    reset,
    active,
    notice,
    completed,
    unlocked: completed === STEP_ORDER.length,
    celebrating,
    endCelebration,
  };
}

export type GateState = ReturnType<typeof useGate>;
