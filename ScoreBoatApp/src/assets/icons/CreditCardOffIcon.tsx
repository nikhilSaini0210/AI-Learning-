import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const CreditCardOffIcon: FC<IconProps> = ({ s = rs.font(30), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.error;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name="credit-card-off"
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default CreditCardOffIcon;
