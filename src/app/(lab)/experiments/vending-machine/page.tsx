import type { Metadata } from "next";
import { LabFrame } from "@/components/experiments/LabFrame";
import { VendingMachine } from "@/components/experiments/VendingMachine";

export const metadata: Metadata = {
  title: "Vending Machine experiment",
  description: "Insert a coin, choose a code, and take the skill tile from the tray.",
  alternates: { canonical: "/experiments/vending-machine" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <LabFrame title="Vending Machine" hint="Insert a coin, choose a code, and take the skill tile from the tray.">
      <VendingMachine />
    </LabFrame>
  );
}
