import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  KeyboardEvent as RNKeyboardEvent,
  Platform,
} from 'react-native';

interface UseKeyboardSheetOptions {
  sheetMaxH: number;
  topSafeGap: number;
  screenHeight: number;
}

export const useKeyboardSheet = ({
  sheetMaxH: SHEET_MAX_H,
  topSafeGap: TOP_SAFE_GAP,
  screenHeight,
}: UseKeyboardSheetOptions) => {
  const keyboardAnim = useRef(new Animated.Value(0)).current;
  const [sheetMaxH, setSheetMaxH] = useState(SHEET_MAX_H);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = (e: RNKeyboardEvent) => {
      const kbH = e.endCoordinates.height;
      const dur = Platform.OS === 'ios' ? e.duration || 250 : 200;
      const remaining = screenHeight - kbH;
      const newMaxH = Math.min(SHEET_MAX_H, remaining - TOP_SAFE_GAP);

      setSheetMaxH(newMaxH);

      Animated.timing(keyboardAnim, {
        toValue: kbH,
        duration: dur,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    };

    const onHide = (e: RNKeyboardEvent) => {
      const dur = Platform.OS === 'ios' ? e.duration || 200 : 160;

      setSheetMaxH(SHEET_MAX_H);

      Animated.timing(keyboardAnim, {
        toValue: 0,
        duration: dur,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    };

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [keyboardAnim, SHEET_MAX_H, TOP_SAFE_GAP, screenHeight]);

  return { keyboardAnim, sheetMaxH };
};
