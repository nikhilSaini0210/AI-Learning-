import React, { FC } from 'react';
import { IconProps } from './types';
import { useTheme } from '../../hooks';
import { Icon } from '../../components/ui';
import { rs } from '../../utils';

const SearchIcon: FC<IconProps> = ({ s = rs.font(40), c, styles }) => {
  const { Colors } = useTheme();
  const cs = c ?? Colors.gold;
  return (
    <Icon
      iconFamily="Ionicons"
      name={'search-sharp'}
      color={cs}
      size={s}
      styles={styles}
    />
  );
};

export default SearchIcon;
