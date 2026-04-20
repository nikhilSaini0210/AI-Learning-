import { Image } from 'react-native';
import React, { FC } from 'react';
import { rs } from '../../utils';
import { IconProps } from './types';

const ExamIcon: FC<IconProps> = ({ s = rs.scale(150) }) => {
  return (
    <Image
      source={require('../images/exam.png')}
      style={{
        width: s,
        height: s,
      }}
      resizeMode="contain"
    />
  );
};

export default ExamIcon;