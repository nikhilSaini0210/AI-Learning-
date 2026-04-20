import React, { FC } from 'react';
import { StyleSheet, View } from 'react-native';
import AnimatedLogo from './AnimatedLogo';

interface Props {
  size?: number;
}

const ScoreBoatLoader: FC<Props> = () => {
  return (
    <View style={styles.wrapper}>
      <AnimatedLogo />
    </View>
  );
};

export default ScoreBoatLoader;

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
