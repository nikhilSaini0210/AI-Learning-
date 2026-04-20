import { type FC } from "react";
import { createPortal } from "react-dom";

interface TooltipPortalProps {
  label: string;
  anchorRect: DOMRect;
}

const TooltipPortal: FC<TooltipPortalProps> = ({ label, anchorRect }) => {
  const OFFSET = 12; 

  const top = anchorRect.top + anchorRect.height / 2;
  const left = anchorRect.right + OFFSET;

  const clampedTop = Math.max(8, Math.min(top, window.innerHeight - 40));

  return createPortal(
    <div
      role="tooltip"
      style={{
        position: "fixed",
        top: clampedTop,
        left,
        transform: "translateY(-50%)",
        zIndex: 99999,
        pointerEvents: "none",
      }}
      className="
        px-3 py-1.5 text-xs font-medium rounded-md
        bg-gray-900 dark:bg-gray-700
        text-white
        whitespace-nowrap shadow-lg
        animate-in fade-in zoom-in-95 duration-150
      "
    >
      {label}
      <span
        style={{
          position: "absolute",
          right: "100%",
          top: "50%",
          transform: "translateY(-50%)",
          border: "5px solid transparent",
          borderRightColor: "#111827",
        }}
      />
    </div>,
    document.body,
  );
};

export default TooltipPortal;
