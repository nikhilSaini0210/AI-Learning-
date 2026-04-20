import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const ChevronRight: FC<IconProps> = ({ s = rs.font(22), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.bgDeep;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'chevron-right'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default ChevronRight;
