import type { ElementType, ReactNode } from "react";

/** The centred 760px column with dashed hairline rails. */
export function PageFrame({
  children,
  className = "",
  as: Tag = "div",
  id,
}: {
  children?: ReactNode;
  className?: string;
  as?: ElementType;
  id?: string;
}) {
  return (
    <Tag id={id} className={`relative mx-auto w-full max-w-[760px] border-x border-dashed border-line ${className}`}>
      {children}
    </Tag>
  );
}

/** Thin hatched spacer between sections (hatch shows only in the outer gutters). */
export function GapBand({ className = "", h = "h-7" }: { className?: string; h?: string }) {
  return (
    <div aria-hidden="true" className={`relative w-full bg-stripes ${h} ${className}`}>
      <PageFrame className="h-full bg-bg" />
    </div>
  );
}
