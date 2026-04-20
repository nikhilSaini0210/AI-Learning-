import { FC } from 'react';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { rs } from '../../utils';

const size = rs.verticalScale(220);

const IllustMock: FC<{ color: string }> = ({ color }) => (
  <Svg width={size} height={size} viewBox="0 0 220 220">
    <Circle
      cx="110"
      cy="110"
      r="90"
      stroke={color}
      strokeWidth="1"
      strokeOpacity="0.25"
      fill="none"
      strokeDasharray="6 4"
    />
    <Circle
      cx="110"
      cy="110"
      r="65"
      stroke={color}
      strokeWidth="1.5"
      strokeOpacity="0.35"
      fill="none"
    />
    <Circle
      cx="110"
      cy="110"
      r="42"
      fill={`${color}18`}
      stroke={color}
      strokeWidth="1.5"
      strokeOpacity="0.5"
    />
    <Line
      x1="110"
      y1="68"
      x2="110"
      y2="88"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.7"
    />
    <Line
      x1="110"
      y1="132"
      x2="110"
      y2="152"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.7"
    />
    <Line
      x1="68"
      y1="110"
      x2="88"
      y2="110"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.7"
    />
    <Line
      x1="132"
      y1="110"
      x2="152"
      y2="110"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.7"
    />
    <Line
      x1="82"
      y1="82"
      x2="92"
      y2="92"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.5"
    />
    <Line
      x1="128"
      y1="82"
      x2="118"
      y2="92"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.5"
    />
    <Line
      x1="82"
      y1="138"
      x2="92"
      y2="128"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.5"
    />
    <Line
      x1="128"
      y1="138"
      x2="118"
      y2="128"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.5"
    />
    <Circle cx="110" cy="110" r="8" fill={color} fillOpacity="0.9" />
    <Circle cx="110" cy="110" r="4" fill="#fff" fillOpacity="0.95" />
    {[0, 60, 120, 180, 240, 300].map((deg, i) => {
      const rad = (deg * Math.PI) / 180;
      return (
        <Circle
          key={i}
          cx={110 + 65 * Math.cos(rad)}
          cy={110 + 65 * Math.sin(rad)}
          r="4"
          fill={color}
          fillOpacity="0.8"
        />
      );
    })}
    <Rect
      x="90"
      y="136"
      width="40"
      height="4"
      rx="2"
      fill={color}
      fillOpacity="0.35"
    />
    <Rect
      x="96"
      y="144"
      width="28"
      height="3"
      rx="1.5"
      fill={color}
      fillOpacity="0.22"
    />
  </Svg>
);

export default IllustMock;
