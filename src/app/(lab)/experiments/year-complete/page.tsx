import type { Metadata } from "next";
import { LabFrame } from "@/components/experiments/LabFrame";
import { YearComplete } from "@/components/experiments/YearComplete";

export const metadata: Metadata = {
  title: "Year Complete experiment",
  description: "How much of the year is already behind you, calculated from today’s date in your browser.",
  alternates: { canonical: "/experiments/year-complete" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <LabFrame title="Year Complete" hint="How much of the year is already behind you, calculated from today’s date in your browser.">
      <YearComplete />
    </LabFrame>
  );
}
