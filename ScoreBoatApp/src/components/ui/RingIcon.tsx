import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors } from '../../constants';
import Icon from './Icon';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks';

interface Props {
  iconName?: string;
  image?: ImageSourcePropType;
}

const RingIcon: FC<Props> = ({ iconName, image }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  return (
    <View style={styles.iconRing}>
      <LinearGradient
        colors={Colors.goldGradientFade}
        style={[StyleSheet.absoluteFill, { borderRadius: rs.scale(36) }]}
      />
      {iconName ? (
        <Icon
          name={iconName}
          iconFamily="Ionicons"
          color={Colors.iconGold}
          size={rs.font(28)}
        />
      ) : (
        <Image source={image} style={styles.iconGlyph} resizeMode="contain" />
      )}
    </View>
  );
};

export default RingIcon;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    iconRing: {
      width: rs.scale(72),
      height: rs.scale(72),
      borderRadius: rs.scale(36),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: rs.verticalScale(16),
      overflow: 'hidden',
    },
    iconGlyph: {
      width: rs.scale(55),
      height: rs.scale(55),
    },
  });
