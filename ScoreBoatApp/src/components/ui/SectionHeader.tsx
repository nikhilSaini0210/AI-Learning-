import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import { ChevronRight, CircleIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: Animated.WithAnimatedValue<ViewStyle> | ViewStyle;
  woStyle?: ViewStyle | ViewStyle[];
  dot?: boolean;
}

const SectionHeader: FC<SectionHeaderProps> = ({
  title,
  actionLabel,
  onAction,
  style,
  woStyle,
  dot = true,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const showAction = !!actionLabel && typeof onAction === 'function';

  const icon = useMemo(
    () => (dot ? <CircleIcon c={Colors.gold} s={rs.font(6)} /> : null),
    [dot, Colors],
  );

  return (
    <Animated.View style={[styles.row, style, woStyle]}>
      <View style={styles.left}>
        {icon}
        <Text style={styles.title}>{title}</Text>
      </View>

      {showAction && (
        <TouchableOpacity
          onPress={onAction}
          activeOpacity={0.7}
          style={styles.action}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
          <ChevronRight
            s={rs.font(16)}
            c={Colors.gold}
            styles={{ marginBottom: rs.verticalScale(2) }}
          />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

export default SectionHeader;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: rs.verticalScale(12),
    },
    left: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
    },
    title: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      letterSpacing: rs.scale(0.2),
    },
    action: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(2),
      paddingVertical: rs.verticalScale(2),
      paddingHorizontal: rs.scale(4),
    },
    actionText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Medium,
      color: Colors.gold,
    },
  });
