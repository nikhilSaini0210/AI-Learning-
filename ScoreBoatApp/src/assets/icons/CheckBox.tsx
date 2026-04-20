import React, { FC } from 'react';
import { IconProps } from './types';

import { Icon } from '../../components/ui';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

const CheckBox: FC<IconProps> = ({ s = rs.font(18), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.success;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'checkbox-marked'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default CheckBox;
