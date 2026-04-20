import { Animated, StyleSheet, TextInput, View } from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import OtpBox from './OtpBox';
import { rs } from '../../../utils';
import { BOX_GAP, BOX_SIZE, OTP_LENGTH, OTPStatus } from '../constants';

interface Props {
  handleVerify?: (code?: string) => void;
  status: OTPStatus;
  onChangeStatus: (status: OTPStatus) => void;
  onSetDigits: (o: string[]) => void;
  digits: string[];
  length?: number;
}

const OTPInput: FC<Props> = ({
  handleVerify,
  status,
  onChangeStatus,
  onSetDigits,
  digits,
  length = OTP_LENGTH,
}) => {
  const s = useMemo(() => getStyles(), []);
  const [focused, setFocused] = useState<number>(-1);

  const inputRefs = useRef<Array<TextInput | null>>(Array(length).fill(null));
  const mountAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const shakeAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const focusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const verifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scaleAnims = useRef(
    Array.from({ length: length }, () => new Animated.Value(0)),
  ).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    mountAnimRef.current = Animated.stagger(
      40,
      scaleAnims.map(a =>
        Animated.spring(a, {
          toValue: 1,
          friction: 6,
          tension: 120,
          useNativeDriver: true,
        }),
      ),
    );
    mountAnimRef.current.start(() => {
      inputRefs.current[0]?.focus();
    });

    return () => {
      mountAnimRef.current?.stop();
      shakeAnimRef.current?.stop();
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
    };
  }, [scaleAnims]);

  useEffect(() => {
    if (status !== 'error') return;
    shakeAnimRef.current?.stop();
    shakeAnim.setValue(0);
    shakeAnimRef.current = Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -8,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 6,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -4,
        duration: 40,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 35,
        useNativeDriver: true,
      }),
    ]);
    shakeAnimRef.current.start();
  }, [status, shakeAnim]);

  const scheduleVerify = useCallback(
    (code: string, delay: number) => {
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = setTimeout(() => handleVerify?.(code), delay);
    },
    [handleVerify],
  );

  const scheduleFocus = useCallback((index: number, delay: number) => {
    if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(
      () => inputRefs.current[index]?.focus(),
      delay,
    );
  }, []);

  const updateDigit = useCallback(
    (index: number, value: string) => {
      const cleaned = value.replace(/\D/g, '');
      if (!cleaned && !value) return;

      if (cleaned.length > 1) {
        const pasteChars = cleaned.slice(0, length).split('');
        const next = Array(length).fill('');
        pasteChars.forEach((c, i) => {
          next[i] = c;
        });
        onSetDigits(next);
        onChangeStatus('idle');

        const focusIdx = Math.min(pasteChars.length, length - 1);
        scheduleFocus(focusIdx, 50);

        if (pasteChars.length === length) {
          scheduleVerify(next.join(''), 100);
        }
        return;
      }

      const char = cleaned.slice(-1);
      const next = [...digits];
      next[index] = char;
      onSetDigits(next);
      onChangeStatus('idle');

      if (char) {
        if (index < length - 1) {
          inputRefs.current[index + 1]?.focus();
        } else {
          inputRefs.current[index]?.blur();
          scheduleVerify(next.join(''), 80);
        }
      }
    },
    [
      digits,
      length,
      onChangeStatus,
      onSetDigits,
      scheduleFocus,
      scheduleVerify,
    ],
  );

  const handleKeyPress = useCallback(
    (index: number, key: string) => {
      if (key !== 'Backspace') return;

      const next = [...digits];
      if (digits[index]) {
        next[index] = '';
        onSetDigits(next);
        onChangeStatus('idle');
      } else if (index > 0) {
        next[index - 1] = '';
        onSetDigits(next);
        onChangeStatus('idle');
        inputRefs.current[index - 1]?.focus();
      }
    },
    [digits, onChangeStatus, onSetDigits],
  );

  const handleFocus = useCallback((i: number) => setFocused(i), []);
  const handleBlur = useCallback(() => setFocused(-1), []);

  const boxes = useMemo(
    () =>
      Array.from({ length }, (_, i) => (
        <View key={i} style={s.relative}>
          <TextInput
            ref={r => {
              inputRefs.current[i] = r;
            }}
            style={s.hiddenInput}
            value={digits[i]}
            onChangeText={v => updateDigit(i, v)}
            onKeyPress={({ nativeEvent }) => handleKeyPress(i, nativeEvent.key)}
            onFocus={() => handleFocus(i)}
            onBlur={handleBlur}
            keyboardType="number-pad"
            maxLength={length}
            selectTextOnFocus
            caretHidden
            contextMenuHidden={false}
          />
          <OtpBox
            digit={digits[i]}
            isFocused={focused === i}
            isError={status === 'error'}
            isSuccess={status === 'success'}
            index={i}
            scaleAnim={scaleAnims[i]}
            shakeAnim={shakeAnim}
          />
        </View>
      )),
    [
      length,
      digits,
      focused,
      status,
      scaleAnims,
      shakeAnim,
      s,
      updateDigit,
      handleKeyPress,
      handleFocus,
      handleBlur,
    ],
  );

  return (
    <Animated.View
      style={[s.boxesRow, { transform: [{ translateX: shakeAnim }] }]}
    >
      {boxes}
    </Animated.View>
  );
};

export default OTPInput;

const getStyles = () =>
  StyleSheet.create({
    boxesRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: BOX_GAP,
      marginBottom: rs.verticalScale(6),
    },
    hiddenInput: {
      position: 'absolute',
      width: BOX_SIZE,
      height: BOX_SIZE,
      opacity: 0,
      zIndex: 10,
    },
    relative: { position: 'relative' },
  });
