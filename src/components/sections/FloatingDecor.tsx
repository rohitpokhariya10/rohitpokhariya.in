import { PixelMonogram } from "@/components/icons/Monogram";
import { MemoryFolder } from "@/components/interactive/MemoryFolder";
import { NeonRopeSign } from "@/components/interactive/NeonRopeSign";

/** Small floating avatar with a message shown by the cursor guide (reference: FloatingMessage). */
function FloatingMessage({ message, className }: { message: string; className: string }) {
  return (
    <div aria-hidden="true" data-cursor={message} className={`absolute z-30 hidden md:block ${className}`}>
      <div className="float-sway relative cursor-pointer">
        <div className="relative flex size-12 items-center justify-center overflow-hidden rounded-full border-[5px] border-blue-800 bg-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]">
          <PixelMonogram className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}

/** Hero decorations positioned like the reference, relative to the full-width hero block. */
export function FloatingDecor() {
  return (
    <>
      <MemoryFolder />
      <NeonRopeSign />
      <FloatingMessage message="Have a good day!" className="right-[12%] top-[30%]" />
      <FloatingMessage message="Keep exploring!" className="left-[12%] top-[560%]" />
      <FloatingMessage message="Thanks for visiting!" className="left-[12%] top-[1060%]" />
    </>
  );
}
