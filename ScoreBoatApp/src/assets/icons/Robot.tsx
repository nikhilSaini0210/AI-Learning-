import { Image } from 'react-native';
import React, { FC } from 'react';
import { IconProps } from './types';
import { rs } from '../../utils';

const Robot: FC<IconProps> = ({ s = rs.scale(30) }) => {
  return (
    <Image
      source={require('../images/robot.png')}
      style={{
        width: s,
        height: s,
      }}
      resizeMode="contain"
    />
  );
};

export default Robot;
