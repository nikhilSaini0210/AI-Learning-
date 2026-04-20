import type { FC } from "react";

interface Props {
  place: number;
}

const Medal: FC<Props> = ({ place }) => {
  const color =
    place === 1
      ? "rgba(255, 213, 74, 0.3)"
      : place === 2
      ? "rgba(192, 192, 192, 0.3)"
      : "rgba(205, 127, 50, 0.3)";

  return (
    <div
      className={`w-16 h-16 rounded-full flex items-center justify-center text-sm font-bold shadow-md`}
      style={{ backgroundColor: color }}
    >
      <div className="text-4xl">
        {place === 1 ? "🥇" : place === 2 ? "🥈" : "🥉"}
      </div>
    </div>
  );
};

export default Medal;
