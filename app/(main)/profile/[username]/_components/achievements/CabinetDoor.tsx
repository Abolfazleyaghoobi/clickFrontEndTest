interface CabinetDoorProps {
  side: "left" | "right";
  isOpen: boolean;
}

export default function CabinetDoor({ side, isOpen }: CabinetDoorProps) {
  const isLeft = side === "left";

  return (
    <div
      className={`
        absolute
        inset-y-0
        z-10
        w-1/2
        [backface-visibility:hidden]
        transition-transform
        duration-700
        ease-in-out
        ${
          isLeft
            ? `
              right-1/2
              [transform-origin:left_center]
              ${
                isOpen
                  ? "[transform:rotateY(-85deg)] sm:[transform:rotateY(-72deg)]"
                  : "[transform:rotateY(0deg)]"
              }
            `
            : `
              left-1/2
              [transform-origin:right_center]
              ${
                isOpen
                  ? "[transform:rotateY(85deg)] sm:[transform:rotateY(72deg)]"
                  : "[transform:rotateY(0deg)]"
              }
            `
        }
      `}
    >
      {/* Door frame */}
      <div
        className="
          relative
          flex
          h-full
          w-full
          flex-col
          overflow-hidden
          border
          border-white/15
          bg-navy/55
          shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]
          backdrop-blur-[2px]
        "
      >
        {[0, 1, 2].map((pane) => (
          <div
            key={pane}
            className={`
              relative
              flex-1
              bg-white/[0.04]
              backdrop-blur-sm
              ${pane !== 2 ? "border-b border-white/10" : ""}
            `}
          >
            {/* Glass sheen */}
            <div
              className="
                absolute
                inset-0
                bg-gradient-to-br
                from-white/[0.08]
                via-transparent
                to-transparent
              "
            />
          </div>
        ))}
      </div>

      {/* Handle */}
      <span
        className={`
          absolute
          top-1/2
          h-11
          w-1.5
          -translate-y-1/2
          rounded-full
          bg-white/40
          shadow-[0_0_10px_rgba(255,255,255,0.12)]
          transition-all
          duration-700
          ${
            isLeft
              ? isOpen
                ? "right-[-5px]"
                : "right-2"
              : isOpen
                ? "left-[-5px]"
                : "left-2"
          }
        `}
      />
    </div>
  );
}
