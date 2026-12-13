import type { Metadata } from "next";
import { LabFrame } from "@/components/experiments/LabFrame";
import { TypeMotion } from "@/components/experiments/TypeMotion";

export const metadata: Metadata = {
  title: "Rohit Type Motion experiment",
  description: "Move over the letters. Press 1 to 4 to switch the effect.",
  alternates: { canonical: "/experiments/rohit-type-motion" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <LabFrame title="Rohit Type Motion" hint="Move over the letters. Press 1 to 4 to switch the effect.">
      <TypeMotion />
    </LabFrame>
  );
}
