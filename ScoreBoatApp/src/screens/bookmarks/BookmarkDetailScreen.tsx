import {
  Animated,
  Easing,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRoute } from '@react-navigation/native';
import { BookmarkDetailsRoutePros } from '../../navigation';
import { SimpleLayout } from '../../components/layout';
import {
  EmptyState,
  EmptyView,
  ErrorState,
  Navbar,
  ScoreBoatLoader,
} from '../../components/ui';
import { formatDate, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { universalStyles } from '../../styles';
import { useApi, useTheme } from '../../hooks';
import { Bookmark, bookmarkApi, FlashcardData, QuestionData } from '../../api';
import { FlashCardDetail, QuestionDetail } from '../../components/bookmarks';
import {
  BookmarkIcon,
  DeleteIcon,
  FlashCardIcon,
  HelpCircle,
} from '../../assets/icons';

const BookmarkDetailScreen: FC = () => {
  const route = useRoute<BookmarkDetailsRoutePros>();
  const { bookmarkId, bookmarkType } = route.params ?? {};
  const [refreshing, setRefreshing] = useState(false);
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;
  const mountAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    mountAnimRef.current = Animated.stagger(80, [
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentAnim, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    mountAnimRef.current.start();

    return () => {
      mountAnimRef.current?.stop();
    };
  }, [headerAnim, contentAnim]);

  const {
    data: bookmark,
    loading,
    error,
    execute: fetchBookmark,
  } = useApi<Bookmark>(
    useCallback(() => bookmarkApi.getById(bookmarkId), [bookmarkId]),
    {
      immediate: true,
      errorToast: true,
      onSuccess: useCallback(() => setRefreshing(false), []),
    },
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchBookmark();
  }, [fetchBookmark]);

  const handleDelete = useCallback(() => {}, []);

  const isFlashcard = bookmarkType === 'flashcard';
  const accentColor = isFlashcard ? Colors.flashCard : Colors.gold;
  const typeLabel = isFlashcard ? 'Flash Card' : 'Question';

  const navbarInnerStyle = useMemo(
    () => ({
      borderColor: `${accentColor}44`,
      backgroundColor: `${accentColor}18`,
    }),
    [accentColor],
  );

  const navbarTextStyle = useMemo(
    () => [
      universalStyles.navBerText,
      { color: accentColor, fontSize: rs.font(12) },
    ],
    [accentColor],
  );

  const navbarIcon = useMemo(
    () =>
      isFlashcard ? (
        <FlashCardIcon c={accentColor} s={rs.font(13)} />
      ) : (
        <HelpCircle c={accentColor} s={rs.font(13)} />
      ),
    [isFlashcard, accentColor],
  );

  const deleteButton = useMemo(
    () => (
      <TouchableOpacity
        onPress={handleDelete}
        style={styles.deleteBtn}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Delete bookmark"
      >
        <DeleteIcon c={Colors.error} s={rs.font(20)} />
      </TouchableOpacity>
    ),
    [handleDelete, styles.deleteBtn, Colors.error],
  );

  const formattedDate = useMemo(
    () => formatDate(bookmark?.createdAt ?? new Date().toISOString()),
    [bookmark?.createdAt],
  );

  const bookmarkContent = useMemo(() => {
    if (isFlashcard) {
      return (
        <FlashCardDetail
          fc={bookmark?.flashcard as FlashcardData}
          enterAnim={contentAnim}
        />
      );
    }
    return (
      <QuestionDetail
        q={bookmark?.question as QuestionData}
        enterAnim={contentAnim}
      />
    );
  }, [isFlashcard, bookmark?.flashcard, bookmark?.question, contentAnim]);

  if (!bookmark && !loading) {
    return (
      <SimpleLayout isScrollable={false}>
        <Navbar
          isBack
          title="Bookmark"
          style={universalStyles.navbar}
          textStyle={universalStyles.navBerText}
        >
          <EmptyView />
        </Navbar>
        <EmptyState message="Bookmark not found" />
      </SimpleLayout>
    );
  }

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isBack
        style={universalStyles.navbar}
        title={typeLabel}
        isInnerActive
        innerStyle={navbarInnerStyle}
        textStyle={navbarTextStyle}
        icon={navbarIcon}
      >
        {deleteButton}
      </Navbar>

      {loading || !bookmark ? (
        <View style={universalStyles.loaderContainer}>
          <ScoreBoatLoader size={140} />
        </View>
      ) : error ? (
        <View style={universalStyles.paddingHorizontal}>
          <ErrorState
            message={error?.userMessage ?? 'Failed to load bookmark'}
            onPress={fetchBookmark}
          />
        </View>
      ) : (
        <ScrollView
          style={[universalStyles.flex, universalStyles.mrTop]}
          contentContainerStyle={universalStyles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.gold}
              colors={[Colors.gold]}
            />
          }
        >
          <Animated.View style={[styles.dateBadge, { opacity: headerAnim }]}>
            <View style={universalStyles.iconTextCon}>
              <BookmarkIcon c={Colors.error} s={rs.font(11)} />
              <Text style={styles.dateText}>Bookmarked {formattedDate}</Text>
            </View>
          </Animated.View>

          {bookmarkContent}
        </ScrollView>
      )}
    </SimpleLayout>
  );
};

export default BookmarkDetailScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    deleteBtn: { padding: rs.scale(4) },
    dateBadge: {
      alignSelf: 'flex-start',
      backgroundColor: Colors.iconBgU,
      borderRadius: rs.scale(10),
      borderWidth: 1,
      borderColor: Colors.tabBorder,
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(4),
      marginBottom: rs.verticalScale(20),
    },
    dateText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
    },
  });
