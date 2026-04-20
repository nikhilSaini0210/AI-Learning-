import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const WifiStrength4: FC<IconProps> = ({ s = rs.font(40), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.error;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name="wifi-strength-4"
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default WifiStrength4;
