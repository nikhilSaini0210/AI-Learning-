import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors, Fonts } from '../../constants';
import { getInitials, rs } from '../../utils';
import { useTheme } from '../../hooks';
import { getRanksConfig } from './contsants';

interface Props {
  name: string;
  rank: 1 | 2 | 3;
  size?: number;
}

const Avatar: FC<Props> = ({ name, rank, size = rs.scale(52) }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const RANK_CONFIG = useMemo(() => getRanksConfig(Colors), [Colors]);
  const cfg = RANK_CONFIG[rank];
  
  return (
    <View
      style={[
        styles.wrap,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <LinearGradient
        colors={cfg.gradient}
        style={[styles.grad, { borderRadius: size / 2 }]}
      >
        <Text style={[styles.initials, { fontSize: size * 0.32 }]}>
          {getInitials(name)}
        </Text>
      </LinearGradient>
    </View>
  );
};

export default Avatar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      overflow: 'hidden',
    },
    grad: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    initials: {
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
    },
  });
