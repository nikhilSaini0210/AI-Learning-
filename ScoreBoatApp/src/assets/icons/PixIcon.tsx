import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const PixIcon: FC<IconProps> = ({ s = rs.font(20), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.bgDeep;
  return (
    <Icon
      name="pix"
      iconFamily="MaterialIcons"
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default PixIcon;
