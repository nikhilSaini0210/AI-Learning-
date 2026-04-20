import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, ReactNode, useMemo } from 'react';
import { rs } from '../../utils';
import LinearGradient from 'react-native-linear-gradient';
import {  Fonts } from '../../constants';
import { ExamIcon, RobotIcon } from '../../assets/icons';
import { usePressScale, useTheme } from '../../hooks';

interface Prosp {
  icon: ReactNode;
  title: string;
  desc: string;
  stat: string;
  statLabel: string;
  colors: string[];
  onPress: () => void;
  enterAnim: Animated.Value;
  isImage?: boolean;
}

const AIFeatureCard: FC<Prosp> = ({
  icon: Icon,
  title,
  desc,
  stat,
  statLabel,
  colors,
  onPress,
  enterAnim,
  isImage = false,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { onIn, onOut, pressScale } = usePressScale();

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [
            { scale: pressScale },
            {
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(20), 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
      >
        <LinearGradient
          colors={colors}
          style={styles.card}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <LinearGradient
            colors={Colors.gradientAiLine}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topLine}
          />
          {Icon}
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.desc} numberOfLines={2}>
            {desc}
          </Text>
          <View style={styles.statRow}>
            <Text style={styles.statVal}>{stat}</Text>
            <Text style={styles.statLabel} numberOfLines={1}>
              {statLabel}
            </Text>
          </View>
          <View style={styles.aiBadge}>
            <RobotIcon />
            <Text style={styles.aiBadgeText}>AI</Text>
          </View>

          {isImage && (
            <View style={styles.imgCon}>
              <ExamIcon />
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default AIFeatureCard;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    wrap: { flex: 1 },
    card: {
      borderRadius: rs.moderateScale(20),
      borderWidth: 1,
      borderColor: Colors.aiCardBorder,
      padding: rs.scale(16),
      minHeight: rs.verticalScale(170),
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.25,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(4) },
      elevation: 6,
    },
    topLine: {
      height: rs.verticalScale(1),
      marginBottom: rs.verticalScale(12),
    },
    title: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(4),
    },
    desc: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      lineHeight: rs.font(17),
      marginBottom: rs.verticalScale(12),
    },
    statRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: rs.scale(4),
      paddingRight: rs.moderateScale(15),
    },
    statVal: {
      fontSize: rs.font(22),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
    },
    statLabel: {
      fontSize: rs.font(10),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
    },
    aiBadge: {
      position: 'absolute',
      top: rs.verticalScale(12),
      right: rs.scale(12),
      backgroundColor: Colors.aiBadgeBg,
      borderRadius: rs.scale(8),
      paddingHorizontal: rs.scale(6),
      paddingVertical: rs.verticalScale(2),
      flexDirection: 'row',
      gap: rs.scale(2),
    },
    aiBadgeText: {
      fontSize: rs.font(9.5),
      fontFamily: Fonts.SemiBold,
      color: Colors.aiText,
    },
    imgCon: {
      position: 'absolute',
      right: 0,
      bottom: rs.verticalScale(20),
    },
  });
