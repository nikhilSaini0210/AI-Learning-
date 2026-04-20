import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const HelpIcon: FC<IconProps> = ({ s = rs.font(10.5), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.gold;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'help'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default HelpIcon;
