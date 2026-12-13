"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setState("ok");
            setTimeout(() => setState("idle"), 2000);
          } catch {
            setState("fail");
          }
        }}
        aria-label="Copy email address"
        className="shrink-0 cursor-pointer border border-line bg-chip p-2 text-muted transition-colors hover:text-fg"
      >
        {state === "ok" ? <Check className="size-3.5 text-blue-500" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      </button>
      <span role="status" aria-live="polite" className={state === "fail" ? "text-[11px] text-rose-600 dark:text-rose-400" : "sr-only"}>
        {state === "ok" ? "Email copied." : state === "fail" ? "Copy failed. Select the address instead." : ""}
      </span>
    </>
  );
}
