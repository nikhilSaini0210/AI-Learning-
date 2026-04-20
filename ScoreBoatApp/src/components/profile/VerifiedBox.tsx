import { StyleSheet, Text, View } from 'react-native';
import React, { FC } from 'react';
import { rs } from '../../utils';
import { Colors, Fonts } from '../../constants';
import { Icon } from '../ui';

interface Props {
  isExits: boolean;
  isVerified: boolean | undefined;
}

const VerifiedBox: FC<Props> = ({ isExits, isVerified }) => {
  const showIcom = !isExits || isVerified;

  return (
    <View style={[styles.addMobilePill, isVerified && styles.verifiedBg]}>
      {showIcom && (
        <Icon
          iconFamily="Ionicons"
          name={isVerified ? 'checkmark-sharp' : 'add'}
          color={isVerified ? Colors.success : Colors.gold}
          size={rs.font(11)}
        />
      )}
      <Text style={[styles.addMobileText, isVerified && styles.verifedText]}>
        {isExits ? (isVerified ? 'Verified' : 'Verify') : 'Add'}
      </Text>
    </View>
  );
};

export default VerifiedBox;

const styles = StyleSheet.create({
  addMobilePill: {
    backgroundColor: 'rgba(201,168,76,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    borderRadius: rs.scale(20),
    paddingHorizontal: rs.scale(10),
    paddingVertical: rs.verticalScale(3),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: rs.scale(3),
  },
  verifiedBg: {
    borderColor: 'rgba(76,175,125,0.3)',
    backgroundColor: 'rgba(76,175,125,0.12)',
  },
  verifedText: {
    color: Colors.success,
  },
  addMobileText: {
    fontSize: rs.font(11),
    fontFamily: Fonts.SemiBold,
    color: Colors.gold,
  },
});
