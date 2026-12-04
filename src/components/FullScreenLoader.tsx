import HamsterLoader from "./HamsterLoader";
import MoneyLoader from "./MoneyLoader";

export type LoaderKind = "hamster" | "money";

export default function FullScreenLoader({ kind, message }: { kind: LoaderKind; message?: string }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[2px]" role="status" aria-live="polite" aria-label={message || "Loading"}>
      <div className="flex min-h-52 w-full max-w-xs flex-col items-center justify-center rounded-3xl border border-white/70 bg-white/95 px-5 py-6 shadow-2xl shadow-slate-900/15 sm:px-8">
        {kind === "hamster" ? <HamsterLoader /> : <MoneyLoader />}
        {message && <p className="mt-2 text-center text-sm font-semibold text-slate-700">{message}</p>}
        <span className="sr-only">Loading</span>
      </div>
    </div>
  );
}
