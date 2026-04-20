import { Animated, StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { PlanCode } from './constants';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { useTheme } from '../../hooks';
import { getComparisonTable } from './helper';
import { Plans } from '../../api';

interface Props {
  enterAnim: Animated.Value;
  currentPlan: PlanCode;
  plans: Plans[]
}

const ComparisonTable: FC<Props> = ({ enterAnim, currentPlan, plans }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const COMPARISON = getComparisonTable(Colors, plans);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: enterAnim,
          transform: [
            {
              translateY: enterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [rs.verticalScale(24), 0],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={Colors.gradientGoldHighlight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.hairline}
      />

      <View style={styles.headerRow}>
        <View style={styles.colLabel} />
        {(['FREE', 'TRY', 'PRO'] as PlanCode[]).map(code => (
          <View key={code} style={styles.colVal}>
            <Text
              style={[
                styles.headerCode,
                code === 'PRO' && { color: Colors.gold },
                code === currentPlan && styles.decoration,
              ]}
            >
              {code}
            </Text>
            {code === currentPlan && (
              <Text style={styles.headerCurrent}>you</Text>
            )}
          </View>
        ))}
      </View>

      {COMPARISON.map((row, i) => (
        <View key={i} style={[styles.row, i % 2 === 0 && styles.rowAlt]}>
          <View style={styles.colLabel}>
            <View style={styles.rowIcon}>{row.icon}</View>
            <Text style={styles.rowLabel} numberOfLines={2}>
              {row.label}
            </Text>
          </View>
          {([row.free, row.tryP, row.pro] as string[]).map((val, j) => {
            const codes: PlanCode[] = ['FREE', 'TRY', 'PRO'];
            const isCurrentCol = codes[j] === currentPlan;
            const isCheck = val === '✓';
            const isCross = val === '✕';
            return (
              <View key={j} style={styles.colVal}>
                <Text
                  style={[
                    styles.rowVal,
                    isCheck && styles.rowValCheck,
                    isCross && styles.rowValCross,
                    codes[j] === 'PRO' && !isCross && { color: Colors.gold },
                    isCurrentCol && { fontFamily: Fonts.Bold },
                  ]}
                >
                  {val}
                </Text>
              </View>
            );
          })}
        </View>
      ))}
    </Animated.View>
  );
};

export default ComparisonTable;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      backgroundColor: Colors.bgDarkBlue,
      borderRadius: rs.moderateScale(18),
      borderWidth: 1,
      borderColor: Colors.borderDarkBlue,
      overflow: 'hidden',
      marginBottom: rs.verticalScale(20),
    },
    hairline: { height: rs.verticalScale(1.5) },
    headerRow: {
      flexDirection: 'row',
      paddingVertical: rs.verticalScale(12),
      paddingHorizontal: rs.scale(12),
      borderBottomWidth: 1,
      borderBottomColor: Colors.tabBorder,
    },
    colLabel: {
      flex: 2.2,
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(4),
    },
    colVal: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerCode: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Bold,
      color: Colors.textSecondary,
      letterSpacing: rs.scale(0.5),
    },
    headerCurrent: {
      fontSize: rs.font(8.5),
      fontFamily: Fonts.Regular,
      color: Colors.gold,
    },
    row: {
      flexDirection: 'row',
      paddingVertical: rs.verticalScale(11),
      paddingHorizontal: rs.scale(12),
      alignItems: 'center',
    },
    rowAlt: {
      backgroundColor: Colors.bgRow,
    },
    rowIcon: {
      marginRight: rs.scale(6),
    },
    rowLabel: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      flex: 1,
    },
    rowVal: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Medium,
      color: Colors.textSecondary,
      textAlign: 'center',
    },
    rowValCheck: {
      color: Colors.success,
      fontSize: rs.font(14),
      fontFamily: Fonts.Bold,
    },
    rowValCross: { color: Colors.textMuted },
    decoration: {
      textDecorationLine: 'underline',
    },
  });
