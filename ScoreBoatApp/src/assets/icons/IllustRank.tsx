import { FC } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { rs } from '../../utils';

const size = rs.verticalScale(220);

const IllustRank: FC<{ color: string }> = ({ color }) => (
  <Svg width={size} height={size} viewBox="0 0 220 220">
    <Rect
      x="82"
      y="120"
      width="56"
      height="55"
      rx="4"
      fill={`${color}30`}
      stroke={color}
      strokeWidth="1.5"
      strokeOpacity="0.6"
    />
    <Rect
      x="40"
      y="138"
      width="44"
      height="37"
      rx="4"
      fill={`${color}1A`}
      stroke={color}
      strokeWidth="1"
      strokeOpacity="0.4"
    />
    <Rect
      x="136"
      y="145"
      width="44"
      height="30"
      rx="4"
      fill={`${color}1A`}
      stroke={color}
      strokeWidth="1"
      strokeOpacity="0.4"
    />
    <Rect
      x="98"
      y="130"
      width="24"
      height="12"
      rx="3"
      fill={color}
      fillOpacity="0.7"
    />
    <Rect
      x="50"
      y="148"
      width="24"
      height="10"
      rx="3"
      fill={color}
      fillOpacity="0.45"
    />
    <Rect
      x="148"
      y="154"
      width="22"
      height="10"
      rx="3"
      fill={color}
      fillOpacity="0.45"
    />
    <Path d="M104 112 L110 100 L116 112 Z" fill={color} fillOpacity="0.85" />
    <Circle cx="104" cy="112" r="3" fill={color} />
    <Circle cx="110" cy="100" r="3" fill={color} />
    <Circle cx="116" cy="112" r="3" fill={color} />
    {[
      [62, 100],
      [158, 98],
      [110, 62],
    ].map(([x, y], i) => (
      <Circle
        key={i}
        cx={x}
        cy={y}
        r={i === 2 ? 5 : 3.5}
        fill={color}
        fillOpacity={i === 2 ? 0.8 : 0.5}
      />
    ))}
    <Path
      d="M42 185 Q80 165 110 150 Q142 135 178 110"
      stroke={color}
      strokeWidth="2"
      strokeOpacity="0.45"
      fill="none"
      strokeLinecap="round"
      strokeDasharray="5 3"
    />
  </Svg>
);

export default IllustRank;
