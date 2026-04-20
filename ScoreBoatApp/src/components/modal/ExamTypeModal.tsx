import {
  Animated,
  Easing,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { FC, useEffect, useMemo, useRef } from 'react';
import { rs } from '../../utils';
import { Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { HairLine } from '../ui';
import {
  ChevronDoubleRight,
  ClipBoardIcon,
  CloseIcon,
  TrophyIcon,
} from '../../assets/icons';
import { Mode } from '../../api';
import { MODE_DATA } from '../../screens/practice-hub';
import { useTheme } from '../../hooks';

interface Props {
  visible: boolean;
  exam: string;
  onClose: () => void;
  onSelect: (mode: Mode) => void;
  options: MODE_DATA[];
}

const ExamTypeModal: FC<Props> = ({
  options: OPTIONS,
  visible,
  exam,
  onClose,
  onSelect,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const sheetAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }).start();
      Animated.spring(sheetAnim, {
        toValue: 0,
        friction: 9,
        tension: 70,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
      Animated.timing(sheetAnim, {
        toValue: 300,
        duration: 240,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }
  }, [visible, backdropAnim, sheetAnim]);

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.root} pointerEvents="box-none">
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[styles.sheet, { transform: [{ translateY: sheetAnim }] }]}
        >
          <HairLine hairLineStyle={styles.hairline} />
          <View style={styles.handle} />

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Choose Test Type</Text>
              <Text style={styles.examBadge}>{exam}</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <CloseIcon c={Colors.textMuted} s={rs.font(13)} />
            </TouchableOpacity>
          </View>

          <View style={styles.options}>
            {OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.key}
                onPress={() => onSelect(opt.modeId)}
                activeOpacity={0.85}
                style={styles.optionWrap}
              >
                <LinearGradient
                  colors={opt.colors}
                  style={[
                    styles.option,
                    { borderColor: opt.accentColor + '44' },
                  ]}
                >
                  <View
                    style={[
                      styles.optionIcon,
                      { backgroundColor: opt.accentColor + '20' },
                    ]}
                  >
                    {opt.modeId === 'take_exam' ? (
                      <TrophyIcon c={opt.accentColor} s={rs.font(26)} />
                    ) : (
                      <ClipBoardIcon c={opt.accentColor} s={rs.font(26)} />
                    )}
                  </View>
                  <View style={styles.optionText}>
                    <Text
                      style={[styles.optionTitle, { color: opt.accentColor }]}
                    >
                      {opt.title}
                    </Text>
                    <Text style={styles.optionSub}>{opt.subtitle}</Text>
                  </View>

                  <ChevronDoubleRight s={rs.font(22)} c={opt.accentColor} />
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ height: rs.verticalScale(20) }} />
        </Animated.View>
      </View>
    </Modal>
  );
};

export default ExamTypeModal;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    root: { ...StyleSheet.absoluteFill },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: Colors.backDropBg,
    },
    sheet: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: Colors.bgCard,
      borderTopLeftRadius: rs.moderateScale(28),
      borderTopRightRadius: rs.moderateScale(28),
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',
      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.4,
      shadowRadius: rs.scale(28),
      shadowOffset: { width: 0, height: -rs.verticalScale(6) },
      elevation: 28,
    },
    hairline: {
      marginBottom: rs.verticalScale(0),
      height: rs.verticalScale(1.5),
    },
    handle: {
      alignSelf: 'center',
      width: rs.scale(40),
      height: rs.verticalScale(4),
      borderRadius: rs.scale(2),
      backgroundColor: Colors.tabBorder,
      marginTop: rs.verticalScale(10),
      marginBottom: rs.verticalScale(4),
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: rs.scale(20),
      paddingVertical: rs.verticalScale(14),
    },
    title: {
      fontSize: rs.font(18),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(4),
    },
    examBadge: {
      alignSelf: 'flex-start',
      fontSize: rs.font(11),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
      backgroundColor: Colors.bgGold,
      borderRadius: rs.scale(8),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(2),
    },
    closeBtn: {
      width: rs.scale(32),
      height: rs.scale(32),
      borderRadius: rs.scale(16),
      backgroundColor: Colors.closeBg,
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    options: { paddingHorizontal: rs.scale(16), gap: rs.verticalScale(10) },
    optionWrap: { borderRadius: rs.moderateScale(16), overflow: 'hidden' },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(14),
      padding: rs.scale(16),
      borderWidth: 1.5,
      borderRadius: rs.moderateScale(16),
    },
    optionIcon: {
      width: rs.scale(52),
      height: rs.scale(52),
      borderRadius: rs.scale(16),
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    optionText: { flex: 1 },
    optionTitle: {
      fontSize: rs.font(16),
      fontFamily: Fonts.Bold,
      marginBottom: rs.verticalScale(4),
    },
    optionSub: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textSecondary,
      lineHeight: rs.font(18),
    },
  });
