import { roles } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";

export function Experience({ level = 2, id = "experience" }: { level?: 1 | 2; id?: string }) {
  const RoleHeading = level === 1 ? "h2" : "h3";
  return (
    <section id={id} aria-labelledby={`${id}-title`} >
      <SectionBand title="Experience" titleId={`${id}-title`} level={level} />
      <PageFrame>
        <ol>
          {roles.map((job, i) => (
            <li
              key={job.company}
              data-reveal
              suppressHydrationWarning
              style={{ "--reveal-delay": `${i * 50}ms` } as React.CSSProperties}
              className={`px-6 py-6 transition-colors duration-200 hover:bg-hover sm:px-8 ${i > 0 ? "border-t border-line" : ""}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <RoleHeading className="flex flex-wrap items-center gap-x-2 text-[15.5px] font-semibold text-fg">
                  {job.title}
                  <span aria-hidden="true" className="text-soft">
                    ·
                  </span>
                  <span className="text-muted">{job.company}</span>
                </RoleHeading>
                <p className="font-mono text-[11px] text-soft-label">
                  <time dateTime={job.start}>{job.period.split(" – ")[0]}</time> – {job.end ? <time dateTime={job.end}>{job.period.split(" – ")[1]}</time> : "Present"}
                  <span aria-hidden="true"> · </span>
                  {job.location}
                </p>
              </div>
              <ul className="mt-3 max-w-2xl space-y-1.5 text-[13.5px] leading-relaxed text-muted">
                {job.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-0.5 shrink-0 text-soft">
                      •
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </PageFrame>
    </section>
  );
}
