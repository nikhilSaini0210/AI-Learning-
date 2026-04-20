import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useMemo } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { universalStyles } from '../../styles';
import { DeleteIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  enterAnim: Animated.Value;
  isSelecting: boolean;
  selectedIds: Set<string>;
  onDelete: () => void;
  deleting: boolean;
}

const Toolbar: FC<Props> = ({
  enterAnim,
  isSelecting,
  selectedIds,
  onDelete,
  deleting,
}) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const count = selectedIds.size;
  const hasSelection = count > 0;
  const isDisabled = !hasSelection || deleting;

  const translateY = useMemo(
    () =>
      enterAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [rs.verticalScale(100), 0],
      }),
    [enterAnim],
  );

  const gradientColors = hasSelection
    ? Colors.errorGradient
    : Colors.gradientDisabled;

  const deleteLabel = deleting
    ? 'Deleting…'
    : hasSelection
    ? `Delete (${count})`
    : 'Delete';

  return (
    <Animated.View
      style={[
        styles.toolbar,
        { transform: [{ translateY }], opacity: enterAnim },
      ]}
      pointerEvents={isSelecting ? 'auto' : 'none'}
    >
      <LinearGradient
        colors={Colors.gradientBg}
        style={styles.toolbarFade}
        pointerEvents="none"
      />

      <View style={styles.toolbarInner}>
        <View style={styles.toolbarCount}>
          <Text style={styles.toolbarCountNum}>{count}</Text>
          <Text style={styles.toolbarCountLabel}>selected</Text>
        </View>

        <TouchableOpacity
          onPress={onDelete}
          activeOpacity={0.85}
          disabled={isDisabled}
          style={[
            styles.deleteSelBtn,
            !hasSelection && styles.deleteSelBtnDisabled,
          ]}
        >
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.deleteSelGrad}
          >
            <View style={universalStyles.iconTextCon}>
              {!deleting && (
                <DeleteIcon
                  c={hasSelection ? Colors.white : Colors.textMuted}
                  s={rs.font(14)}
                  styles={universalStyles.mrBottom}
                />
              )}
              <Text
                style={[
                  styles.deleteSelText,
                  !hasSelection && styles.deleteSelTextMuted,
                ]}
              >
                {deleteLabel}
              </Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default Toolbar;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    toolbar: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 99,
    },
    toolbarFade: { height: rs.verticalScale(28) },
    toolbarInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(12),
      paddingHorizontal: rs.wp(5),
      paddingBottom: rs.verticalScale(28),
      paddingTop: rs.verticalScale(4),
      backgroundColor: Colors.bgDeep,
    },
    toolbarCount: {
      backgroundColor: Colors.destructiveBg,
      borderRadius: rs.scale(12),
      borderWidth: 1,
      borderColor: Colors.destructiveBorder,
      paddingHorizontal: rs.scale(12),
      paddingVertical: rs.verticalScale(6),
      alignItems: 'center',
      minWidth: rs.scale(56),
    },
    toolbarCountNum: {
      fontSize: rs.font(16),
      fontFamily: Fonts.Bold,
      color: Colors.error,
    },
    toolbarCountLabel: {
      fontSize: rs.font(9),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
    deleteSelBtn: {
      flex: 1,
      borderRadius: rs.moderateScale(14),
      overflow: 'hidden',
      shadowColor: Colors.error,
      shadowOpacity: 0.35,
      shadowRadius: rs.scale(12),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
      elevation: 6,
    },
    deleteSelBtnDisabled: { shadowOpacity: 0, elevation: 0 },
    deleteSelGrad: {
      height: rs.verticalScale(52),
      alignItems: 'center',
      justifyContent: 'center',
    },
    deleteSelText: {
      fontSize: rs.font(15),
      fontFamily: Fonts.Bold,
      color: Colors.white,
      letterSpacing: rs.scale(0.2),
    },
    deleteSelTextMuted: {
      color: Colors.textMuted,
    },
  });
