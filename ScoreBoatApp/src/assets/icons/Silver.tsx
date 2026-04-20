import { Image } from 'react-native';
import React, { FC } from 'react';
import { rs } from '../../utils';
import { IconProps } from './types';

const Silver: FC<IconProps> = ({ s = rs.scale(30) }) => {
  return (
    <Image
      source={require('../images/2nd-place.png')}
      style={{
        width: s,
        height: s,
      }}
      resizeMode="contain"
    />
  );
};

export default Silver;
