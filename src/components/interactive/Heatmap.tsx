"use client";
import { useState } from "react";
import { describeDay, type ContributionCalendar, type ContributionDay } from "@/lib/contributions";

const OPACITY = [0.07, 0.25, 0.45, 0.7, 1];
const CELL = 10;
const GAP = 3;

export function Heatmap({ calendar }: { calendar: ContributionCalendar }) {
  const [tip, setTip] = useState<{ day: ContributionDay; x: number; y: number } | null>(null);
  const width = calendar.weeks.length * (CELL + GAP) - GAP;
  return (
    <figure className="relative">
      <div className="overflow-x-auto pb-2" tabIndex={0} aria-label="Contribution calendar, scroll horizontally on small screens">
        <div className="relative" style={{ minWidth: width }}>
          <div className="relative mb-1.5 h-3.5 font-mono text-[10px] text-soft-label" aria-hidden="true">
            {calendar.months.map((m) => (
              <span key={`${m.label}-${m.week}`} className="absolute top-0" style={{ left: m.week * (CELL + GAP) }}>
                {m.label}
              </span>
            ))}
          </div>
          <div
            role="img"
            aria-label={`${calendar.total.toLocaleString("en-US")} GitHub contributions in the last year`}
            className="flex gap-[3px]"
            onMouseLeave={() => setTip(null)}
          >
            {calendar.weeks.map((w, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {w.map((d, di) =>
                  d ? (
                    <span
                      key={d.date}
                      className="block size-[10px] rounded-[2px] bg-fg transition-transform duration-150 hover:scale-125"
                      style={{ opacity: OPACITY[d.level] }}
                      onMouseEnter={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        const host = e.currentTarget.closest("figure")!.getBoundingClientRect();
                        setTip({ day: d, x: r.left - host.left + CELL / 2, y: r.top - host.top });
                      }}
                    />
                  ) : (
                    <span key={`e${di}`} className="block size-[10px]" />
                  ),
                )}
              </div>
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-4 font-mono text-[11px] text-muted">
            <span>{calendar.total.toLocaleString("en-US")} contributions in the last year</span>
            <span className="flex items-center gap-1.5" aria-hidden="true">
              Less
              {OPACITY.map((o) => (
                <span key={o} className="size-[10px] rounded-[2px] bg-fg" style={{ opacity: o }} />
              ))}
              More
            </span>
          </div>
        </div>
      </div>
      {tip && (
        <span
          role="tooltip"
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-fg px-2 py-1 font-mono text-[10px] text-bg shadow-md"
          style={{ left: tip.x, top: tip.y - 6 }}
        >
          {describeDay(tip.day)}
        </span>
      )}
      <figcaption className="sr-only">Source: GitHub public contribution calendar, refreshed every six hours.</figcaption>
    </figure>
  );
}
