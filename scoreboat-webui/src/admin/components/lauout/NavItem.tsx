import { ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FC } from "react";
import TooltipPortal from "./TooltipPortal";

interface NavItemProps {
  path: string;
  label: string;
  icon: FC<{ className?: string }>;
  isActive: boolean;
  sidebarOpen: boolean;
  onClick: () => void;
}

const NavItem: FC<NavItemProps> = ({
  label,
  icon: Icon,
  isActive,
  sidebarOpen,
  onClick,
}) => {
  const [tooltipRect, setTooltipRect] = useState<DOMRect | null>(null);
  const itemRef = useRef<HTMLDivElement>(null);

  const showTooltip = !sidebarOpen && tooltipRect !== null;

  const handleMouseEnter = useCallback(() => {
    if (!sidebarOpen && itemRef.current) {
      setTooltipRect(itemRef.current.getBoundingClientRect());
    }
  }, [sidebarOpen]);

  const handleMouseLeave = useCallback(() => {
    setTooltipRect(null);
  }, []);

  useEffect(() => {
    const nav = itemRef.current?.closest("nav");
    if (!nav) return;
    const onScroll = () => setTooltipRect(null);
    nav.addEventListener("scroll", onScroll, { passive: true });
    return () => nav.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      ref={itemRef}
      className="relative flex items-center"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-r-full bg-linear-to-b from-blue-500 to-purple-500" />
      )}

      <button
        onClick={onClick}
        aria-current={isActive ? "page" : undefined}
        className={`
          w-full flex items-center py-3 rounded-lg
          transition-all duration-200
          ${sidebarOpen ? "gap-3 px-4 justify-start" : "justify-center px-2"}
          ${
            isActive
              ? "bg-linear-to-r from-blue-600/10 to-purple-600/10 text-blue-600 dark:text-blue-400"
              : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
          }
        `}
      >
        <Icon className="w-5 h-5 shrink-0" />

        {sidebarOpen && <span className="font-medium">{label}</span>}

        {sidebarOpen && isActive && (
          <ChevronRight className="w-4 h-4 ml-auto" />
        )}
      </button>

      {showTooltip && <TooltipPortal label={label} anchorRect={tooltipRect!} />}
    </div>
  );
};

export default NavItem;