import {
  Animated,
  Easing,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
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
import { SimpleLayout } from '../../components/layout';
import {
  EmptyState,
  ErrorState,
  Navbar,
  ScoreBoatLoader,
} from '../../components/ui';
import { ERRORS, getApiError, navigate, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import {
  FilterTabs,
  FlashcardCard,
  ListFooter,
  Stats,
  StatsStrip,
  Toolbar,
} from '../../components/bookmarks';
import { FilterTab } from './constants';
import { useApi, useTheme, useToast } from '../../hooks';
import { Bookmark, bookmarkApi } from '../../api';
import { universalStyles } from '../../styles';
import QuestionCard from '../../components/bookmarks/QuestionCard';
import MultiDeleteNavbar from '../../components/ui/MultiDeleteNavbar';
import { routes } from '../../navigation';
import { TabScreenProps } from '../../context';
import { BookmarkIcon, FlashCardIcon, HelpCircle } from '../../assets/icons';

const BookmarksScreen: FC<TabScreenProps> = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { toast } = useToast();

  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [pageNum, setPageNum] = useState<number>(1);
  const [initialLoad, setInitialLoad] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bookmarkList, setBookmarkList] = useState<Bookmark[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loadMore, setLoadMore] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const hasMounted = useRef(false);
  const toolbarAnim = useRef(new Animated.Value(0)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    animRef.current?.stop();
    animRef.current = Animated.timing(toolbarAnim, {
      toValue: isSelecting ? 1 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animRef.current.start();

    if (!isSelecting) {
      setSelectedIds(new Set());
    }

    return () => {
      animRef.current?.stop();
    };
  }, [isSelecting, toolbarAnim]);

  const {
    pagination,
    loading,
    error,
    execute: fetchBookmarks,
  } = useApi<Bookmark[]>(
    useCallback(
      () =>
        bookmarkApi.getAll({
          page: pageNum,
          limit: 10,
          bookmarkType: activeFilter === 'all' ? undefined : activeFilter,
        }),
      [activeFilter, pageNum],
    ),
    {
      immediate: true,
      errorToast: true,
      onSuccess: data => {
        setInitialLoad(false);
        setRefreshing(false);
        setBookmarkList(prev => (pageNum === 1 ? data : [...prev, ...data]));
        setLoadMore(false);
      },
    },
  );

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    fetchBookmarks();
  }, [activeFilter, fetchBookmarks]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setInitialLoad(true);
    setPageNum(1);
    await fetchBookmarks();
  }, [fetchBookmarks]);

  const onEndReached = useCallback(() => {
    if (loading || !pagination || pageNum >= pagination.pages) return;
    setLoadMore(true);
    setPageNum(prev => prev + 1);
  }, [loading, pagination, pageNum]);

  const handleDelete = useCallback(
    async (id: string) => {
      let snapshot: { item: Bookmark; index: number } | null = null;

      setBookmarkList(prev => {
        const index = prev.findIndex(b => b._id === id);
        if (index !== -1) snapshot = { item: prev[index], index };
        return prev.filter(b => b._id !== id);
      });

      try {
        const r = await bookmarkApi.delete(id);
        if (r.data.success) {
          toast.success(r.data.message ?? 'Bookmark deleted successfully');
          fetchBookmarks();
        }
      } catch (err) {
        if (snapshot) {
          const { item, index } = snapshot;
          setBookmarkList(prev => {
            const copy = [...prev];
            copy.splice(index, 0, item);
            return copy;
          });
        }
        const errorAPI = getApiError(err);
        toast.error(errorAPI?.userMessage ?? ERRORS.DELETE_FAILED.message);
      }
    },
    [fetchBookmarks, toast],
  );

  const handleCardPress = useCallback((item: Bookmark) => {
    navigate?.(routes.BookmarkDetails, {
      bookmarkId: item._id,
      bookmarkType: item.bookmarkType,
    });
  }, []);

  const handleLongPress = useCallback(
    (id: string) => {
      setIsSelecting(true);
      setSelectedIds(prev => {
        const next = new Set(prev);
        if (!isSelecting) {
          next.clear();
          next.add(id);
        } else {
          next.has(id) ? next.delete(id) : next.add(id);
        }
        return next;
      });
    },
    [isSelecting],
  );

  const handleSelectAll = useCallback(() => {
    setSelectedIds(prev =>
      prev.size === bookmarkList.length
        ? new Set()
        : new Set(bookmarkList.map(b => b._id)),
    );
  }, [bookmarkList]);

  const handleCancelSelect = useCallback(() => {
    setIsSelecting(false);
  }, []);

  const handleDeleteSelected = useCallback(async () => {
    if (selectedIds.size === 0 || deleting) return;

    const ids = Array.from(selectedIds);
    let removed: { item: Bookmark; index: number }[] = [];

    setDeleting(true);
    setBookmarkList(prev => {
      removed = prev
        .map((b, i) => (ids.includes(b._id) ? { item: b, index: i } : null))
        .filter((x): x is { item: Bookmark; index: number } => x !== null);
      return prev.filter(b => !ids.includes(b._id));
    });
    setIsSelecting(false);
    setSelectedIds(new Set());

    try {
      const r = await bookmarkApi.deleteMultiple({ bookmarkIds: ids });
      if (r.data.success) {
        toast.success(r.data.message ?? 'Bookmarks deleted successfully');
        fetchBookmarks();
      }
    } catch (err) {
      if (removed.length) {
        setBookmarkList(prev => {
          const copy = [...prev];
          removed.forEach(({ item, index }) => copy.splice(index, 0, item));
          return copy;
        });
      }
      const errorAPI = getApiError(err);
      toast.error(errorAPI?.userMessage ?? ERRORS.DELETE_FAILED.message);
    } finally {
      setDeleting(false);
    }
  }, [selectedIds, deleting, toast, fetchBookmarks]);

  const counts = useMemo<Record<FilterTab, number>>(() => {
    const flashcard = bookmarkList.filter(
      b => b.bookmarkType === 'flashcard',
    ).length;
    const question = bookmarkList.filter(
      b => b.bookmarkType === 'question',
    ).length;
    return { all: bookmarkList.length, flashcard, question };
  }, [bookmarkList]);

  const stats = useMemo<Stats[]>(
    () => [
      {
        label: 'Total',
        value: pagination?.total ?? bookmarkList.length,
        icon: (
          <BookmarkIcon
            c={Colors.error}
            s={rs.font(16)}
            styles={styles.statIcon}
          />
        ),
        color: Colors.error,
      },
      {
        label: 'Flash Cards',
        value: counts.flashcard,
        icon: (
          <FlashCardIcon
            c={Colors.flashCard}
            s={rs.font(16)}
            styles={styles.statIcon}
          />
        ),
        color: Colors.flashCard,
      },
      {
        label: 'Questions',
        value: counts.question,
        icon: (
          <HelpCircle
            c={Colors.gold}
            s={rs.font(16)}
            styles={styles.statIcon}
          />
        ),
        color: Colors.gold,
      },
    ],
    [pagination?.total, bookmarkList.length, counts, Colors, styles.statIcon],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Bookmark; index: number }) => {
      const isSelected = selectedIds.has(item._id);
      const commonProps = {
        item,
        index,
        onDelete: handleDelete,
        onPress: handleCardPress,
        onLongPress: handleLongPress,
        isSelecting,
        isSelected,
      };

      return item.bookmarkType === 'flashcard' ? (
        <FlashcardCard {...commonProps} />
      ) : (
        <QuestionCard {...commonProps} />
      );
    },
    [selectedIds, handleDelete, handleCardPress, handleLongPress, isSelecting],
  );

  const keyExtractor = useCallback(
    (item: Bookmark, idx: number) => `${item._id}_${idx}`,
    [],
  );

  const hasMore = pagination ? pageNum < pagination.pages || loadMore : false;

  const emptyIcon = useMemo(() => {
    if (activeFilter === 'flashcard')
      return <FlashCardIcon s={rs.font(40)} c={Colors.flashCard} />;
    if (activeFilter === 'question')
      return <HelpCircle s={rs.font(40)} c={Colors.gold} />;
    return <BookmarkIcon s={rs.font(40)} c={Colors.error} />;
  }, [activeFilter, Colors]);

  const emptyMessage = useMemo(() => {
    if (activeFilter === 'flashcard')
      return {
        message: 'No flash cards saved',
        submessage: 'Bookmark flash cards during your study sessions',
      };
    if (activeFilter === 'question')
      return {
        message: 'No questions saved',
        submessage: 'Bookmark questions you want to revisit later',
      };
    return {
      message: 'No bookmarks yet',
      submessage: 'Save questions and flash cards to review them here',
    };
  }, [activeFilter]);

  const handleFilterChange = useCallback((f: FilterTab) => {
    setPageNum(1);
    setActiveFilter(f);
  }, []);

  return (
    <SimpleLayout isScrollable={false}>
      {isSelecting ? (
        <MultiDeleteNavbar
          onCancel={handleCancelSelect}
          onSelectAll={handleSelectAll}
          length={bookmarkList.length}
          selectedIds={selectedIds}
        />
      ) : (
        <Navbar
          isBack={false}
          title="Bookmarks"
          style={[styles.navbar, universalStyles.viewCon]}
        >
          {pagination && (
            <View style={styles.totalBadge}>
              <Text style={styles.totalText}>{pagination.total}</Text>
            </View>
          )}
        </Navbar>
      )}

      {!initialLoad && (
        <View
          style={[universalStyles.paddingHorizontal, universalStyles.mrTop]}
        >
          <StatsStrip stats={stats} />
          <FilterTabs
            active={activeFilter}
            counts={counts}
            onChange={handleFilterChange}
          />
        </View>
      )}

      {initialLoad ? (
        <View style={styles.loaderContainer}>
          <ScoreBoatLoader size={140} />
        </View>
      ) : error ? (
        <View style={universalStyles.paddingHorizontal}>
          <ErrorState
            message={error.userMessage ?? 'Failed to load bookmarks'}
            onPress={fetchBookmarks}
          />
        </View>
      ) : (
        <FlatList
          data={bookmarkList}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={[
            styles.listContent,
            bookmarkList.length === 0 && universalStyles.flex,
          ]}
          showsVerticalScrollIndicator={false}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.3}
          ListFooterComponent={hasMore ? ListFooter : null}
          ListEmptyComponent={
            <EmptyState
              icon={emptyIcon}
              message={emptyMessage.message}
              submessage={emptyMessage.submessage}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.gold}
              colors={[Colors.gold]}
            />
          }
        />
      )}

      <Toolbar
        enterAnim={toolbarAnim}
        selectedIds={selectedIds}
        isSelecting={isSelecting}
        onDelete={handleDeleteSelected}
        deleting={deleting}
      />
    </SimpleLayout>
  );
};

export default BookmarksScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    navbar: {
      justifyContent: 'space-between',
    },
    totalBadge: {
      backgroundColor: Colors.bgGold,
      borderRadius: rs.scale(12),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(3),
    },
    totalText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.Bold,
      color: Colors.gold,
    },
    loaderContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    listContent: {
      paddingHorizontal: rs.wp(2),
      paddingBottom: rs.verticalScale(45),
    },
    statIcon: {
      marginBottom: rs.verticalScale(2),
    },
  });
