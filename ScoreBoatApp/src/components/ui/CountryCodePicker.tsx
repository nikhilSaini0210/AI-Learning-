import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useRef, useState } from 'react';
import { COUNTRY_CODES, rs } from '../../utils';
import { Colors, Fonts } from '../../constants';

const CountryCodePicker: FC<{
  value: string;
  onChange: (v: string) => void;
}> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const dropAnim = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    const toValue = open ? 0 : 1;
    setOpen(!open);
    Animated.spring(dropAnim, {
      toValue,
      friction: 7,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  const select = (code: string) => {
    onChange(code);
    setOpen(false);
    Animated.spring(dropAnim, {
      toValue: 0,
      friction: 7,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.wrap}>
      <TouchableOpacity onPress={toggle} activeOpacity={0.8} style={styles.btn}>
        <Text style={styles.value}>{value}</Text>
        <Animated.Text
          style={[
            styles.arrow,
            {
              transform: [
                {
                  rotate: dropAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '180deg'],
                  }),
                },
              ],
            },
          ]}
        >
          ▾
        </Animated.Text>
      </TouchableOpacity>

      {open && (
        <Animated.View
          style={[
            styles.dropdown,
            {
              opacity: dropAnim,
              transform: [
                { scaleY: dropAnim },
                {
                  translateY: dropAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-rs.verticalScale(8), 0],
                  }),
                },
              ],
            },
          ]}
        >
          {COUNTRY_CODES.map(code => (
            <TouchableOpacity
              key={code}
              onPress={() => select(code)}
              style={styles.option}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionText,
                  value === code && { color: Colors.gold },
                ]}
              >
                {code}
              </Text>
              {value === code && <Text style={styles.optionCheck}>✓</Text>}
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}
    </View>
  );
};

export default CountryCodePicker;

const styles = StyleSheet.create({
  wrap: { position: 'relative', zIndex: 10 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs.scale(4),
    height: rs.verticalScale(52),
    paddingHorizontal: rs.scale(12),
    backgroundColor: Colors.bgInput,
    borderRadius: rs.moderateScale(12),
    borderWidth: 1,
    borderColor: Colors.tabBorder,
  },
  value: {
    fontSize: rs.font(14),
    fontFamily: Fonts.SemiBold,
    color: Colors.textPrimary,
  },
  arrow: { fontSize: rs.font(11), color: Colors.gold },
  dropdown: {
    position: 'absolute',
    top: rs.verticalScale(56),
    left: 0,
    right: 0,
    backgroundColor: Colors.bgCard,
    borderRadius: rs.moderateScale(12),
    borderWidth: 1,
    borderColor: Colors.tabBorder,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: rs.scale(10),
    shadowOffset: { width: 0, height: rs.verticalScale(4) },
    elevation: 10,
    zIndex: 20,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: rs.verticalScale(11),
    paddingHorizontal: rs.scale(14),
    borderBottomWidth: 1,
    borderBottomColor: Colors.tabBorder,
  },
  optionText: {
    fontSize: rs.font(13),
    fontFamily: Fonts.Medium,
    color: Colors.textSecondary,
  },
  optionCheck: {
    fontSize: rs.font(13),
    color: Colors.gold,
    fontFamily: Fonts.Bold,
  },
});
