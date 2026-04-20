import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { FC, useCallback, useMemo } from 'react';
import { LINKS, openLink, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { useTheme } from '../../hooks';
import { CheckIcon, WaringIcon } from '../../assets/icons';

interface Props {
  value: boolean;
  error?: string;
  onChange: (v: boolean) => void;
}

const CheckBox: FC<Props> = ({ value, error, onChange }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const borderColor = useMemo(
    () => (value ? Colors.gold : Colors.borderIdle),
    [value, Colors.gold, Colors.borderIdle],
  );

  const boxStyle = useMemo(
    () => [styles.box, { borderColor }],
    [styles.box, borderColor],
  );

  const onToggle = useCallback(() => onChange(!value), [onChange, value]);

  const onPressTerms = useCallback(() => {
    openLink(LINKS.TERMS_CONDITIONS, {
      alertMessage:
        'Could not open the Terms & Conditions. Please try again later.',
    });
  }, []);

  const onPressPrivacy = useCallback(() => {
    openLink(LINKS.PRIVACY_POLICY, {
      alertMessage:
        'Could not open the Privacy Policy. Please try again later.',
    });
  }, []);

  return (
    <View style={styles.wrapper}>
      <View style={styles.boxCon}>
        <Pressable
          style={boxStyle}
          onPress={onToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: value }}
          accessibilityLabel="Accept Terms & Conditions and Privacy Policy"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          {value ? <CheckIcon s={rs.font(12)} c={Colors.gold} /> : null}
        </Pressable>

        <Text style={styles.privacyText}>
          I agree to the{' '}
          <Text onPress={onPressTerms} style={styles.link}>
            Terms & Conditions
          </Text>{' '}
          and{' '}
          <Text onPress={onPressPrivacy} style={styles.link}>
            Privacy Policy
          </Text>
        </Text>
      </View>

      <View style={styles.errorContainer}>
        {error ? (
          <>
            <WaringIcon
              s={rs.font(14)}
              c={Colors.error}
              styles={{ marginRight: rs.scale(4) }}
            />
            <Text style={styles.errorMsg}>{error}</Text>
          </>
        ) : null}
      </View>
    </View>
  );
};

export default CheckBox;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrapper: {
      marginBottom: rs.verticalScale(2),
    },
    boxCon: {
      flexDirection: 'row',
      gap: rs.scale(10),
    },
    box: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors.bgInput,
      borderWidth: 1.5,
      borderRadius: rs.moderateScale(3),
      height: rs.verticalScale(18),
      width: rs.verticalScale(18),
      overflow: 'visible',
    },
    privacyText: {
      flex: 1,
      fontSize: rs.font(13),
      color: Colors.textSecondary,
      fontFamily: Fonts.Regular,
    },

    link: {
      color: Colors.gold,
      fontFamily: Fonts.SemiBold,
    },
    errorContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: rs.verticalScale(3),
      minHeight: rs.verticalScale(18),
    },
    errorMsg: {
      fontSize: rs.font(11.5),
      fontFamily: Fonts.Regular,
      color: Colors.error,
      paddingLeft: rs.scale(2),
    },
  });
