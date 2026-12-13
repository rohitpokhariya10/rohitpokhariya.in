import type { ReactNode } from "react";
import { PageFrame } from "./PageFrame";

const cross = "pointer-events-none absolute z-20 hidden h-[3px] w-[3px] bg-fg opacity-40 min-[761px]:block";

/** Full-bleed titled band: rules across the viewport, registration marks on the rails. */
export function SectionBand({
  title,
  aside,
  level = 2,
  titleId,
}: {
  title: string;
  aside?: ReactNode;
  level?: 1 | 2;
  titleId?: string;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className="relative w-full border-y border-line bg-stripes">
      <PageFrame className="bg-bg">
        <span aria-hidden="true" className={`${cross} left-0 top-0 -translate-x-1/2 -translate-y-1/2`} />
        <span aria-hidden="true" className={`${cross} right-0 top-0 translate-x-1/2 -translate-y-1/2`} />
        <span aria-hidden="true" className={`${cross} bottom-0 left-0 -translate-x-1/2 translate-y-1/2`} />
        <span aria-hidden="true" className={`${cross} bottom-0 right-0 translate-x-1/2 translate-y-1/2`} />
        <div className="flex min-h-14 w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-3 sm:px-8">
          <Heading id={titleId} className="font-serif text-2xl font-normal tracking-wide text-fg">
            {title}
          </Heading>
          {aside}
        </div>
      </PageFrame>
    </div>
  );
}
