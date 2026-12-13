"use client";
import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { yearProgress, type YearProgress } from "@/lib/dates";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function isoToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** How much of the year is complete, computed in the browser from today's date (or a picked date). */
export function YearComplete() {
  const [date, setDate] = useState<string | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the date is only known on the client
    setDate(isoToday());
  }, []);

  const prog: YearProgress | null = date ? yearProgress(new Date(`${date}T12:00:00Z`), "UTC") : null;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-center gap-3">
        <label className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-widest text-soft-label">
          Date
          <input
            type="date"
            value={date ?? ""}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="rounded-md border border-line bg-card px-3 py-1.5 font-mono text-[12px] text-fg"
          />
        </label>
        <button type="button" onClick={() => setDate(isoToday())} className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line px-3 py-2 font-mono text-[11px] text-muted hover:text-fg">
          <RotateCcw className="size-3.5" aria-hidden="true" /> Today
        </button>
      </div>
      {prog ? (
        <>
          <p className="text-center font-serif text-[clamp(48px,12vw,120px)] leading-none tabular-nums" aria-live="polite">
            {prog.percent.toFixed(1)}%
          </p>
          <p className="mt-2 text-center font-mono text-[12px] text-muted">
            {prog.done} of {prog.total} days of {prog.year} are complete · {prog.total - prog.day} days left after today
          </p>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-chip" aria-hidden="true">
            <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-700" style={{ width: `${prog.percent}%` }} />
          </div>
          <ol className="mt-8 grid grid-cols-3 gap-4 sm:grid-cols-4" aria-label={`Calendar of ${prog.year}`}>
            {MONTHS.map((m, mi) => {
              const days = new Date(Date.UTC(prog.year, mi + 1, 0)).getUTCDate();
              const start = Math.floor((Date.UTC(prog.year, mi, 1) - Date.UTC(prog.year, 0, 1)) / 86_400_000) + 1;
              const doneInMonth = Math.max(0, Math.min(days, prog.done - start + 1));
              return (
                <li key={m}>
                  <p className="mb-1 font-mono text-[10px] text-soft-label">
                    {m} <span className="sr-only">: {doneInMonth} of {days} days complete</span>
                  </p>
                  <div className="grid grid-cols-7 gap-[3px]" aria-hidden="true">
                    {Array.from({ length: days }, (_, d) => {
                      const doy = start + d;
                      const cls = doy < prog.day ? "bg-emerald-500" : doy === prog.day ? "bg-amber-400 ring-1 ring-fg" : "bg-chip";
                      return <span key={d} className={`aspect-square rounded-[2px] ${cls}`} />;
                    })}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      ) : (
        <p className="text-center font-mono text-[12px] text-muted">Calculating from today’s date…</p>
      )}
    </div>
  );
}
