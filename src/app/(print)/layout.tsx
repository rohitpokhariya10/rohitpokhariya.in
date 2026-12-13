/** Bare layout for print views (no portfolio chrome). */
export default function PrintLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-bg text-fg print:bg-white print:text-black">{children}</div>;
}
