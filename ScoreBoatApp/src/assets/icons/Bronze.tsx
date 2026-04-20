import { Image } from 'react-native';
import React, { FC } from 'react';
import { IconProps } from './types';
import { rs } from '../../utils';

const Bronze: FC<IconProps> = ({ s = rs.scale(30) }) => {
  return (
    <Image
      source={require('../images/3rd-place.png')}
      style={{
        width: s,
        height: s,
      }}
      resizeMode="contain"
    />
  );
};

export default Bronze;
