type P = { className?: string };

/** GitHub mark (Octicons "mark-github", MIT). */
export function GitHubIcon({ className = "" }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

/** Simplified LinkedIn "in" tile. */
export function LinkedInIcon({ className = "" }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <path d="M2 1h12a1 1 0 011 1v12a1 1 0 01-1 1H2a1 1 0 01-1-1V2a1 1 0 011-1zm1.6 5v6.4h2V6h-2zm1-3.2a1.15 1.15 0 100 2.3 1.15 1.15 0 000-2.3zM7.3 6v6.4h2V9.2c0-.9.4-1.5 1.15-1.5.7 0 1 .5 1 1.4v3.3h2V8.8c0-1.9-1-2.95-2.5-2.95-.85 0-1.4.4-1.7.85V6H7.3z" />
    </svg>
  );
}

/** Simplified LeetCode-style bracket mark. */
export function LeetCodeIcon({ className = "" }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9.6 1.6 4 7.4a1.9 1.9 0 000 2.7l2.4 2.5a1.9 1.9 0 002.7 0l1.6-1.6" />
      <path d="M6.6 8.7h6.2" />
      <path d="M10.6 4.6 9.3 3.3" />
    </svg>
  );
}
