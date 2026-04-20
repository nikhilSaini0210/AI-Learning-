import { FC } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { rs } from '../../utils';

const size = rs.verticalScale(220);

const IllustFlash: FC<{ color: string }> = ({ color }) => (
  <Svg width={size} height={size} viewBox="0 0 220 220">
    <Rect
      x="55"
      y="68"
      width="120"
      height="90"
      rx="14"
      fill={`${color}10`}
      stroke={color}
      strokeWidth="1"
      strokeOpacity="0.3"
      transform="rotate(-5, 115, 113)"
    />
    <Rect
      x="50"
      y="62"
      width="120"
      height="90"
      rx="14"
      fill={`${color}18`}
      stroke={color}
      strokeWidth="1.8"
      strokeOpacity="0.7"
    />
    <Rect
      x="50"
      y="62"
      width="120"
      height="4"
      rx="2"
      fill={color}
      fillOpacity="0.6"
    />
    <Rect
      x="66"
      y="80"
      width="88"
      height="5"
      rx="2.5"
      fill={color}
      fillOpacity="0.5"
    />
    <Rect
      x="66"
      y="94"
      width="72"
      height="4"
      rx="2"
      fill={color}
      fillOpacity="0.3"
    />
    <Rect
      x="66"
      y="106"
      width="80"
      height="4"
      rx="2"
      fill={color}
      fillOpacity="0.22"
    />
    <Path
      d="M130 136 Q145 130 145 120 Q145 110 130 110"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.55"
      fill="none"
      strokeLinecap="round"
    />
    <Path
      d="M126 132 L130 136 L127 140"
      stroke={color}
      strokeWidth="1.8"
      strokeOpacity="0.55"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {[
      [165, 75],
      [50, 150],
      [170, 155],
      [45, 75],
    ].map(([x, y], i) => (
      <Circle
        key={i}
        cx={x}
        cy={y}
        r={i % 2 === 0 ? 3.5 : 2.2}
        fill={color}
        fillOpacity={i % 2 === 0 ? 0.55 : 0.38}
      />
    ))}
  </Svg>
);

export default IllustFlash;
