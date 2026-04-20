import {
  Animated,
  Easing,
  FlatList,
  Keyboard,
  ListRenderItemInfo,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ITEM_HEIGHT,
  SEARCH_DEBOUNCE_MS,
  SelectModalItem,
  SelectModalProps,
  SHEET_MAX_H,
  TOP_SAFE_GAP,
} from './constants';
import { rs } from '../../utils';
import { useDebounce, useKeyboardSheet, useTheme } from '../../hooks';
import { AppColors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import SearchBar from '../ui/SearchBar';
import EmptyState from '../ui/EmptyState';
import RowItem from './RowItem';
import { CloseIcon, SearchIcon } from '../../assets/icons';
import { ScoreBoatLoader } from '../ui';

function SelectModal<T extends SelectModalItem>({
  visible,
  onClose,
  title,
  subtitle,
  data,
  keyExtractor,
  labelExtractor,
  iconExtractor,
  subLabelExtractor,
  selectedKeys,
  onSelect,
  onConfirm,
  confirmLabel = 'Confirm',
  multiSelect = false,
  searchable = false,
  searchPlaceholder = 'Search...',
  emptyMessage = 'No items found',
  selectLoading = false,
}: SelectModalProps<T>) {
  const { Colors } = useTheme();
  const sm = useMemo(() => getStyles(Colors), [Colors]);
  const [query, setQuery] = useState('');

  const backdropAnim = useRef(new Animated.Value(0)).current;
  const sheetAnim = useRef(new Animated.Value(rs.screenHeight)).current;

  const searchSlide = useRef(new Animated.Value(0)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setQuery('');
      Animated.parallel([
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(headerAnim, {
          toValue: 1,
          duration: 320,
          delay: 140,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
      Animated.spring(sheetAnim, {
        toValue: 0,
        friction: 9,
        tension: 80,
        useNativeDriver: false,
      }).start();
      Animated.timing(searchSlide, {
        toValue: 1,
        duration: 280,
        delay: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    } else {
      Keyboard.dismiss();
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start();
      Animated.timing(sheetAnim, {
        toValue: rs.screenHeight,
        duration: 280,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }
  }, [visible, backdropAnim, sheetAnim, headerAnim, searchSlide]);

  const { keyboardAnim, sheetMaxH } = useKeyboardSheet({
    sheetMaxH: SHEET_MAX_H,
    topSafeGap: TOP_SAFE_GAP,
    screenHeight: rs.screenHeight,
  });

  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE_MS);

  const filterData = useMemo(() => {
    if (!debouncedQuery.trim()) return data;
    const q = debouncedQuery.toLowerCase();
    return data.filter(
      item =>
        labelExtractor(item).toLowerCase().includes(q) ||
        (subLabelExtractor?.(item) ?? '').toLowerCase().includes(q),
    );
  }, [data, debouncedQuery, labelExtractor, subLabelExtractor]);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<T>) => (
      <RowItem
        index={index}
        item={item}
        keyExtractor={keyExtractor}
        labelExtractor={labelExtractor}
        iconExtractor={iconExtractor}
        subLabelExtractor={subLabelExtractor}
        isSelected={selectedKeys.includes(keyExtractor(item))}
        isMultiSelect={multiSelect}
        onSelect={onSelect}
      />
    ),
    [
      iconExtractor,
      keyExtractor,
      labelExtractor,
      multiSelect,
      onSelect,
      selectedKeys,
      subLabelExtractor,
    ],
  );

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: ITEM_HEIGHT + rs.verticalScale(4),
      offset: (ITEM_HEIGHT + rs.verticalScale(4)) * index,
      index,
    }),
    [],
  );

  const keyExt = useCallback((item: T) => keyExtractor(item), [keyExtractor]);

  const selCount = selectedKeys.length;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={sm.root} pointerEvents="box-none">
        <TouchableWithoutFeedback
          onPress={() => {
            Keyboard.dismiss();
            onClose();
          }}
        >
          <Animated.View style={[sm.backdrop, { opacity: backdropAnim }]} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[
            sm.sheet,
            {
              maxHeight: sheetMaxH,
              bottom: keyboardAnim,
              transform: [{ translateY: sheetAnim }],
            },
          ]}
          onTouchStart={Keyboard.dismiss}
        >
          <LinearGradient
            colors={Colors.gradientGoldHighlight}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={sm.hairline}
          />

          <View style={sm.handle} />

          <Animated.View
            style={[
              sm.header,
              {
                opacity: headerAnim,
                transform: [
                  {
                    translateY: headerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-rs.verticalScale(10), 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={sm.headerLeft}>
              <Text style={sm.title}>{title}</Text>
              {subtitle && <Text style={sm.subtitle}>{subtitle}</Text>}
            </View>
            <View style={sm.headerRight}>
              {multiSelect && selCount > 0 && (
                <View style={sm.countBadge}>
                  <Text style={sm.countText}>{selCount}</Text>
                </View>
              )}
              <TouchableOpacity
                onPress={onClose}
                style={sm.closeBtn}
                activeOpacity={0.7}
              >
                <CloseIcon s={rs.font(15)} c={Colors.textMuted} />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {searchable && (
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder={searchPlaceholder}
              slideAnim={searchSlide}
              style={sm.serach}
            />
          )}

          <LinearGradient
            colors={Colors.gradientHeroLine}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={sm.divider}
          />

          {selectLoading ? (
            <ScoreBoatLoader />
          ) : (
            <FlatList<T>
              data={filterData}
              keyExtractor={keyExt}
              renderItem={renderItem}
              getItemLayout={getItemLayout}
              contentContainerStyle={[
                sm.listContent,
                filterData.length === 0 && sm.keyboardView,
              ]}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              onScrollBeginDrag={Keyboard.dismiss}
              keyboardDismissMode="on-drag"
              ListEmptyComponent={
                <EmptyState
                  message={
                    debouncedQuery
                      ? `No results for ${debouncedQuery}`
                      : emptyMessage
                  }
                  icon={debouncedQuery ? <SearchIcon /> : undefined}
                  submessage={'Try a different search term'}
                />
              }
              ItemSeparatorComponent={null}
            />
          )}

          {onConfirm && !selectLoading && (
            <View style={sm.footer}>
              <LinearGradient
                colors={Colors.gradientHeroLine}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={sm.footerDivider}
              />
              <View style={sm.footerInner}>
                <TouchableOpacity
                  onPress={onClose}
                  style={sm.cancelBtn}
                  activeOpacity={0.7}
                >
                  <Text style={sm.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onConfirm}
                  activeOpacity={0.85}
                  style={[
                    sm.confirmBtn,
                    selCount === 0 && sm.confirmBtnDisabled,
                  ]}
                  disabled={selCount === 0}
                >
                  <LinearGradient
                    colors={
                      selCount > 0
                        ? Colors.buttonGradient
                        : Colors.gradientDisabled
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={sm.confirmBtnGrad}
                  >
                    <Text
                      style={[
                        sm.confirmText,
                        selCount === 0 && sm.confirmTextDisabled,
                      ]}
                    >
                      {confirmLabel}
                      {selCount > 0 ? ` (${selCount})` : ''}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}
          <View style={{ height: rs.verticalScale(20) }} />
        </Animated.View>
      </View>
    </Modal>
  );
}

export default SelectModal;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    root: {
      ...StyleSheet.absoluteFill,
    },
    keyboardView: {
      flex: 1,
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: Colors.backDropBg,
    },
    sheetOuter: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
    },
    sheet: {
      position: 'absolute',
      left: 0,
      right: 0,
      backgroundColor: Colors.bgCard,
      borderTopLeftRadius: rs.moderateScale(26),
      borderTopRightRadius: rs.moderateScale(26),
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: Colors.tabBorder,
      overflow: 'hidden',

      shadowColor: Colors.shadowDark,
      shadowOpacity: 0.4,
      shadowRadius: rs.scale(24),
      shadowOffset: { width: 0, height: -rs.verticalScale(6) },
      elevation: 20,
    },
    hairline: {
      height: rs.verticalScale(1.5),
      width: '100%',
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
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingHorizontal: rs.scale(20),
      paddingTop: rs.verticalScale(10),
      paddingBottom: rs.verticalScale(14),
    },
    headerLeft: {
      flex: 1,
      paddingRight: rs.scale(12),
    },
    headerRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(8),
    },
    title: {
      fontSize: rs.font(18),
      fontFamily: Fonts.Bold,
      color: Colors.textPrimary,
      letterSpacing: rs.scale(0.1),
    },
    subtitle: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginTop: rs.verticalScale(3),
    },
    countBadge: {
      minWidth: rs.scale(24),
      height: rs.scale(24),
      borderRadius: rs.scale(12),
      backgroundColor: Colors.gold,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: rs.scale(6),
    },
    countText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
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

    serach: {
      paddingHorizontal: rs.scale(16),
    },

    divider: {
      height: rs.verticalScale(1),
      marginBottom: rs.verticalScale(6),
    },

    listContent: {
      paddingHorizontal: rs.scale(12),
      paddingTop: rs.verticalScale(4),
      paddingBottom: rs.verticalScale(12),
    },

    footer: {
      backgroundColor: Colors.bgCard,
    },
    footerDivider: {
      height: rs.verticalScale(1),
    },
    footerInner: {
      flexDirection: 'row',
      gap: rs.scale(10),
      paddingHorizontal: rs.scale(16),
      paddingVertical: rs.verticalScale(14),
    },
    cancelBtn: {
      flex: 1,
      height: rs.verticalScale(50),
      borderRadius: rs.moderateScale(14),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
    },
    confirmBtn: {
      flex: 2,
      borderRadius: rs.moderateScale(14),
      overflow: 'hidden',
      shadowColor: Colors.gold,
      shadowOpacity: 0.35,
      shadowRadius: rs.scale(10),
      shadowOffset: { width: 0, height: rs.verticalScale(3) },
      elevation: 6,
    },
    confirmBtnDisabled: {
      shadowOpacity: 0,
      elevation: 0,
    },
    confirmBtnGrad: {
      height: rs.verticalScale(50),
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Bold,
      color: Colors.bgDeep,
      letterSpacing: rs.scale(0.3),
    },
    confirmTextDisabled: {
      color: Colors.textMuted,
    },
  });
