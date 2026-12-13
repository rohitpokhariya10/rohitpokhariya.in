import type { Metadata } from "next";
import { VendingMachine } from "@/components/experiments/VendingMachine";

export const metadata: Metadata = {
  title: "Vending Machine experiment",
  description: "An isometric, line-drawn vending machine stocked with skills. Drag the coin into the slot, press a key and take what drops.",
  alternates: { canonical: "/experiments/vending-machine" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col items-center pb-10">
      <h1 className="sr-only">Vending Machine experiment</h1>
      <VendingMachine />
    </div>
  );
}
