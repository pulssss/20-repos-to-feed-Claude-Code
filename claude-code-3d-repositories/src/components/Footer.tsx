import { HANDLE, PROFILE_URL } from "../config";
import { XLogo } from "./Icons";

export function Footer({ onReset }: { onReset: () => void }) {
  return (
    <footer className="border-t border-white/[0.08] px-6 py-14">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="text-[22px] font-semibold tracking-[-0.03em] text-white">@{HANDLE}</p>
          <p className="mt-2 text-[13px] leading-relaxed text-[#86868b]">
            Not affiliated with any of the listed projects. Star counts are approximate and change daily. All
            trademarks belong to their respective owners.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px]">
          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-white transition-opacity hover:opacity-70"
          >
            <XLogo className="h-3.5 w-3.5" /> Follow on X
          </a>
          <button onClick={onReset} className="text-[#86868b] transition-colors hover:text-white">
            Reset progress
          </button>
          <span className="text-[#86868b]">© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
