import { StyleSheet, View, ViewStyle } from 'react-native';
import React, { FC } from 'react';
import { rs } from '../../utils';

interface Props {
  style?: ViewStyle | ViewStyle[];
}

const EmptyView: FC<Props> = ({ style }) => {
  return <View style={[styles.empty, style]} />;
};

export default EmptyView;

const styles = StyleSheet.create({
  empty: {
    width: rs.wp(15),
  },
});
