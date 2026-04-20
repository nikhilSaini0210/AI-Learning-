import {
  Animated,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import React, { FC, useCallback, useMemo, useRef } from 'react';
import { AppColors, Fonts } from '../../constants';
import { rs } from '../../utils';
import { CloseIcon, SearchIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  slideAnim: Animated.Value;
  style?: ViewStyle;
}

const ANIM_CONFIG = {
  duration: 200,
  useNativeDriver: false,
} as const;

const SearchBar: FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder,
  slideAnim,
  style,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const inputRef = useRef<TextInput>(null);
  const focusAnim = useRef(new Animated.Value(0)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const runAnim = useCallback(
    (toValue: number) => {
      animRef.current?.stop();
      animRef.current = Animated.timing(focusAnim, {
        toValue,
        ...ANIM_CONFIG,
      });
      animRef.current.start(() => {
        animRef.current = null;
      });
    },
    [focusAnim],
  );

  const handleFocus = useCallback(() => runAnim(1), [runAnim]);
  const handleBlur = useCallback(() => runAnim(0), [runAnim]);
  const handleClear = useCallback(() => {
    onChange('');
    inputRef.current?.focus();
  }, [onChange]);

  const borderColor = useMemo(
    () =>
      focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [Colors.tabBorder, Colors.gold],
      }),
    [focusAnim, Colors.tabBorder, Colors.gold],
  );

  const slideStyle = useMemo(
    () => ({
      opacity: slideAnim,
      transform: [
        {
          translateY: slideAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [-rs.verticalScale(14), 0],
          }),
        },
      ],
    }),
    [slideAnim],
  );

  return (
    <Animated.View style={[styles.wrap, style, slideStyle]}>
      <Animated.View style={[styles.container, { borderColor }]}>
        <SearchIcon s={rs.font(20)} c={Colors.gold} />

        <TextInput
          ref={inputRef}
          style={styles.input}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          onFocus={handleFocus}
          onBlur={handleBlur}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="never"
          selectionColor={Colors.gold}
          cursorColor={Colors.gold}
        />

        {value.length > 0 && (
          <TouchableOpacity
            onPress={handleClear}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.clearBtn}
            activeOpacity={0.7}
          >
            <CloseIcon s={rs.font(14)} c={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </Animated.View>
    </Animated.View>
  );
};

export default SearchBar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      paddingBottom: rs.verticalScale(8),
    },
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.bgInput,
      borderRadius: rs.moderateScale(14),
      borderWidth: 1.5,
      paddingHorizontal: rs.scale(12),
      height: rs.verticalScale(50),
      gap: rs.scale(8),
    },
    input: {
      flex: 1,
      color: Colors.textPrimary,
      fontFamily: Fonts.Regular,
      fontSize: rs.font(14),
      padding: 0,
    },
    clearBtn: {
      padding: rs.scale(4),
    },
  });
