import type { Metadata } from "next";
import { TypeMotion } from "@/components/experiments/TypeMotion";

export const metadata: Metadata = {
  title: "Rohit Type Motion experiment",
  description: "Stickers are dealt around a loading ring, fly into the letters of Rohit's name, and swap in as you move over them. Five effects: Lens, Pop, Wave, Sticker and Burst.",
  alternates: { canonical: "/experiments/rohit-type-motion" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <TypeMotion />;
}
