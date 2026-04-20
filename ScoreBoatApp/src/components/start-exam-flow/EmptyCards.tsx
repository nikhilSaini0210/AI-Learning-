import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';
import { FlashCardIcon, RobotIcon } from '../../assets/icons';
import { universalStyles } from '../../styles';

const EmptyCards: FC<{ onPress: () => void }> = ({ onPress }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <View style={styles.centred}>
      <FlashCardIcon
        c={Colors.flashCard}
        s={rs.font(44)}
        styles={{ marginBottom: rs.verticalScale(16) }}
      />

      <Text style={styles.errorTitle}>No cards generated</Text>
      <Text style={styles.errorSub}>
        Tap below to try generating flash cards for this topic.
      </Text>
      <TouchableOpacity
        onPress={onPress}
        style={styles.retryBtn}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={Colors.flashCardLGradient}
          style={styles.retryGrad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={universalStyles.iconTextCon}>
            <RobotIcon s={rs.font(14)} c={Colors.success} />
            <Text style={styles.retryText}>Generate Flash Cards</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

export default EmptyCards;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    centred: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: rs.wp(8),
    },
    loadingText: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(20),
    },
    errorIcon: { fontSize: rs.font(44), marginBottom: rs.verticalScale(12) },
    errorTitle: {
      fontSize: rs.font(18),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(6),
    },
    errorSub: {
      fontSize: rs.font(13),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      textAlign: 'center',
      lineHeight: rs.font(20),
      marginBottom: rs.verticalScale(22),
    },
    retryBtn: {
      borderRadius: rs.moderateScale(14),
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.3,
      shadowRadius: rs.scale(10),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
      elevation: 5,
    },
    retryGrad: {
      paddingHorizontal: rs.scale(32),
      height: rs.verticalScale(50),
      alignItems: 'center',
      justifyContent: 'center',
    },
    retryText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
    },
  });
