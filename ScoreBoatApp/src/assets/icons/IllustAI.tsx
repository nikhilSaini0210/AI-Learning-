import { FC } from 'react';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { rs } from '../../utils';

const size = rs.verticalScale(220);

const IllustAI: FC<{ color: string }> = ({ color }) => (
  <Svg width={size} height={size} viewBox="0 0 220 220">
    <Circle
      cx="110"
      cy="110"
      r="85"
      stroke={`${color}22`}
      strokeWidth="8"
      fill="none"
    />
    <Circle
      cx="110"
      cy="110"
      r="85"
      stroke={color}
      strokeWidth="8"
      fill="none"
      strokeDasharray="320 214"
      strokeDashoffset="0"
      strokeLinecap="round"
      rotation="-90"
      origin="110,110"
      strokeOpacity="0.7"
    />
    <Circle
      cx="110"
      cy="110"
      r="62"
      fill={`${color}10`}
      stroke={color}
      strokeWidth="1.5"
      strokeOpacity="0.5"
    />
    <Line
      x1="110"
      y1="110"
      x2="110"
      y2="68"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeOpacity="0.85"
    />
    <Line
      x1="110"
      y1="110"
      x2="132"
      y2="118"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeOpacity="0.6"
    />
    <Circle cx="110" cy="110" r="5" fill={color} fillOpacity="0.9" />
    {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => {
      const rad = (deg * Math.PI) / 180;
      const r0 = i % 3 === 0 ? 52 : 56;
      return (
        <Line
          key={i}
          x1={110 + r0 * Math.cos(rad)}
          y1={110 + r0 * Math.sin(rad)}
          x2={110 + 62 * Math.cos(rad)}
          y2={110 + 62 * Math.sin(rad)}
          stroke={color}
          strokeWidth={i % 3 === 0 ? 2 : 1}
          strokeOpacity={i % 3 === 0 ? 0.7 : 0.35}
        />
      );
    })}
    <Rect
      x="85"
      y="155"
      width="50"
      height="16"
      rx="8"
      fill={`${color}20`}
      stroke={color}
      strokeWidth="1"
      strokeOpacity="0.5"
    />
    <Rect
      x="91"
      y="160"
      width="38"
      height="4"
      rx="2"
      fill={color}
      fillOpacity="0.5"
    />
  </Svg>
);

export default IllustAI;
