import {
  Animated,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
  ViewStyle,
} from 'react-native';
import React, { FC, ReactNode, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { usePressScale, useTheme } from '../../hooks';

interface InfoRowProps {
  icon?: ReactNode;
  label: string;
  value?: string | React.ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  destructive?: boolean;
  style?: ViewStyle;
  right?: React.ReactNode;
}

const InfoRow: FC<InfoRowProps> = ({
  icon: Icon,
  label,
  value,
  onPress,
  chevron = Boolean(onPress),
  destructive = false,
  style,
  right,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { onIn, onOut, pressScale } = usePressScale();

  const onInPress = () => {
    if (!onPress) return;
    onIn();
  };
  const onOutPress = () => {
    if (!onPress) return;
    onOut();
  };

  const labelColor = destructive ? Colors.error : Colors.textPrimary;

  const inner = (
    <Animated.View
      style={[styles.row, style, { transform: [{ scale: pressScale }] }]}
    >
      <View
        style={[styles.iconBubble, destructive && styles.destructiveBibble]}
      >
        {Icon}
        {/* <Icon
          iconFamily={iconFamily}
          name={icon}
          color={
            iconColor ? iconColor : destructive ? Colors.error : Colors.gold
          }
          size={rs.font(17)}
        /> */}
      </View>

      <Text style={[styles.label, { color: labelColor }]}>{label}</Text>

      <View style={styles.flex} />

      {right ??
        (value !== undefined && (
          <Text style={styles.value} numberOfLines={1}>
            {value}
          </Text>
        ))}

      {chevron && (
        <></>
        // <Icon
        //   iconFamily="Ionicons"
        //   name="chevron-forward"
        //   color={destructive ? Colors.error : Colors.textMuted}
        //   size={rs.font(20)}
        //   styles={styles.chevron}
        // />
      )}
    </Animated.View>
  );

  if (!onPress) return inner;

  return (
    <TouchableWithoutFeedback
      onPress={onPress}
      onPressIn={onInPress}
      onPressOut={onOutPress}
    >
      {inner}
    </TouchableWithoutFeedback>
  );
};

export default InfoRow;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: rs.verticalScale(13),
      paddingHorizontal: rs.scale(16),
      gap: rs.scale(12),
    },
    iconBubble: {
      width: rs.scale(36),
      height: rs.scale(36),
      borderRadius: rs.scale(10),
      backgroundColor: Colors.goldBgDark,
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    destructiveBibble: {
      backgroundColor: Colors.destructiveBg,
      borderColor: Colors.destructiveBorder,
    },
    flex: {
      flex: 1,
    },
    label: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Medium,
      color: Colors.textPrimary,
    },
    value: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      maxWidth: rs.scale(140),
      textAlign: 'right',
    },
    chevron: {
      marginLeft: rs.scale(2),
    },
  });
