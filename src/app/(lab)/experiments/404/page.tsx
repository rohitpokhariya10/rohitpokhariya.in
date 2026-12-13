import type { Metadata } from "next";
import { NotFoundSign } from "@/components/experiments/NotFoundSign";

export const metadata: Metadata = {
  title: "404 sign experiment",
  description: "A neon 404 sign on two wires. Drag and throw the digits; the sign swings and leans away from your pointer.",
  alternates: { canonical: "/experiments/404" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-bg text-fg">
      <h1 className="sr-only">404 sign experiment</h1>
      <NotFoundSign label="404 sign experiment" />
    </div>
  );
}
