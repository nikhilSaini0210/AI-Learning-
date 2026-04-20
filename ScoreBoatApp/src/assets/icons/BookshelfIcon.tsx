import React, { FC } from 'react';
import { IconProps } from './types';

import { Icon } from '../../components/ui';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';

const BookshelfIcon: FC<IconProps> = ({ s = rs.font(20), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.gold;
  return (
    <Icon
      iconFamily="MaterialCommunityIcons"
      name={'bookshelf'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default BookshelfIcon;
