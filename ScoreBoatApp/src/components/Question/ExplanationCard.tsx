import { Animated, StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { universalStyles } from '../../styles';
import LinearGradient from 'react-native-linear-gradient';
import { BulbIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  exp: string;
  enterAnim: Animated.Value;
}

const ExplanationCard: FC<Props> = ({ exp, enterAnim }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const explanationMaxH = useMemo(
    () =>
      enterAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, rs.screenHeight],
      }),
    [enterAnim],
  );
  return (
    <Animated.View
      style={[{ maxHeight: explanationMaxH }, universalStyles.overFlow]}
    >
      <View style={styles.explanationCard}>
        <LinearGradient
          colors={Colors.successGradientF}
          style={styles.explanationGrad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={universalStyles.iconTextCon}>
            <BulbIcon s={rs.font(13)} />
            <Text style={styles.explanationLabel}>Explanation</Text>
          </View>
          <Text style={styles.explanationText}>{exp}</Text>
        </LinearGradient>
      </View>
    </Animated.View>
  );
};

export default ExplanationCard;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    explanationCard: {
      borderRadius: rs.moderateScale(16),
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: Colors.backBorder,
      marginBottom: rs.verticalScale(20),
    },
    explanationGrad: { padding: rs.scale(16) },
    explanationLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Bold,
      color: Colors.success,
    },
    explanationText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      lineHeight: rs.font(22),
      marginTop: rs.verticalScale(8),
    },
  });
