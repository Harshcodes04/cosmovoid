import { LuRefreshCw } from "react-icons/lu";

export default function FeedNotice({ children, retry }) {
  return (
    <div role="status" className="my-6 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-white/10 bg-zinc-950/80 p-6 text-sm text-zinc-300">
      <p>{children}</p>
      <button className="flex items-center gap-2 text-[var(--accent)]" onClick={retry ?? (() => window.location.reload())}>
        <LuRefreshCw size={15} /> Try again
      </button>
    </div>
  );
}
