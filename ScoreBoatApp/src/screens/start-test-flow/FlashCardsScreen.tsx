import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { FC, useCallback, useMemo, useState } from 'react';
import { SimpleLayout } from '../../components/layout';
import { EmptyView, ErrorState, Navbar } from '../../components/ui';
import { universalStyles } from '../../styles';
import { AppColors, Fonts } from '../../constants';
import { getApiError, rs } from '../../utils';
import {
  ArrowLeftThin,
  ArrowRightThin,
  BookmarkIcon,
  CheckIcon,
  FlashCardIcon,
  RefreshIcon,
} from '../../assets/icons';
import {
  DoneScreen,
  EmptyCards,
  FlashCard,
  GeneratingScreen,
  ProgressBar,
} from '../../components/start-exam-flow';
import { useAuth, useFlashCards, useTheme, useToast } from '../../hooks';
import { useRoute } from '@react-navigation/native';
import { FlashcardsRoutePros } from '../../navigation';
import { generateKeyId } from './constants';
import { BookMark } from './interface';
import { bookmarkApi } from '../../api';

const FlashCardsScreen: FC = () => {
  const route = useRoute<FlashcardsRoutePros>();
  const { subject } = route?.params;
  const { user } = useAuth();
  const { toast } = useToast();
  const exam = user?.exam.title ?? 'JEE';
  const topic = `${exam} ${subject}`;
  const {
    cards,
    currentIdx,
    loading,
    error,
    genStep,
    genProgress,
    neverLoaded,
    done,
    doneAnim,
    gotItCount,
    totalCards,
    gotIt,
    reviewAgain,
    prevCard,
    restart,
    regenerate,
  } = useFlashCards({ exam, subject, topic });
  const [bookmarkIdx, setBookmarkIdx] = useState<BookMark[]>([]);
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  const handleBookmark = useCallback(async () => {
    if (cards.length === 0) {
      toast.error('No flashcard to bookmark');
      return;
    }

    const keyId = generateKeyId(currentIdx, 'flashcard');

    const existsItem = bookmarkIdx.find(item => item.currentKeyId === keyId);

    setBookmarkIdx(prev => {
      if (existsItem) {
        return prev.filter(item => item.currentKeyId !== keyId);
      }

      return [
        ...prev,
        {
          _id: 'temp',
          currentKeyId: keyId,
        },
      ];
    });

    try {
      if (existsItem) {
        await bookmarkApi.delete(existsItem._id);
      } else {
        const r = await bookmarkApi.add({
          bookmarkType: 'flashcard',
          flashcard: cards[currentIdx],
        });

        if (r.data.success) {
          const res = r.data.data as { _id: string };
          setBookmarkIdx(prev =>
            prev.map(item =>
              item.currentKeyId === keyId && item._id === 'temp'
                ? { ...item, _id: res._id }
                : item,
            ),
          );
        }
      }
    } catch (err) {
      setBookmarkIdx(prev => {
        if (existsItem) {
          return [...prev, existsItem];
        }
        return prev.filter(item => item.currentKeyId !== keyId);
      });

      const errCon = getApiError(err);

      const msg = errCon
        ? errCon.userMessage
        : existsItem
        ? 'Failed to remove bookmark'
        : 'Failed to add bookmark';

      toast.error(msg);
    }
  }, [currentIdx, bookmarkIdx, cards, toast]);

  const isBookMarkAdded = useMemo(() => {
    const keyId = generateKeyId(currentIdx, 'flashcard');

    return bookmarkIdx.some(it => it.currentKeyId === keyId);
  }, [bookmarkIdx, currentIdx]);

  if (loading) {
    return (
      <SimpleLayout isScrollable={false}>
        <GeneratingScreen
          type="flashcards"
          step={genStep}
          progress={genProgress}
        />
      </SimpleLayout>
    );
  }

  if (error) {
    return (
      <SimpleLayout isScrollable={false}>
        <View style={universalStyles.paddingHorizontal}>
          <ErrorState
            onPress={regenerate}
            message="Generation Failed"
            submessage={error}
            btnLabel="Try Again"
          />
        </View>
      </SimpleLayout>
    );
  }

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isBack={true}
        style={universalStyles.navbar}
        title="Flashcards"
        isInnerActive={true}
        innerStyle={{
          borderColor: Colors.flashCard + 44,
          backgroundColor: Colors.flashCard + 14,
        }}
        textStyle={[
          universalStyles.navBerText,
          { color: Colors.flashCard, fontSize: rs.font(12) },
        ]}
        icon={<FlashCardIcon c={Colors.flashCard} s={rs.font(13)} />}
        children={
          cards.length > 0 ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleBookmark}
              style={[
                styles.diffBadge,
                {
                  backgroundColor: isBookMarkAdded
                    ? Colors.error + 14
                    : Colors.textMuted + 14,
                  borderColor: isBookMarkAdded
                    ? Colors.error + 44
                    : Colors.textMuted + 44,
                },
              ]}
            >
              <BookmarkIcon
                s={rs.font(18)}
                c={isBookMarkAdded ? Colors.error : Colors.textMuted}
              />
            </TouchableOpacity>
          ) : (
            <EmptyView />
          )
        }
      />

      {!neverLoaded && cards.length === 0 ? (
        <View style={universalStyles.paddingHorizontal}>
          <EmptyCards onPress={regenerate} />
        </View>
      ) : done ? (
        <DoneScreen
          gotIt={gotItCount}
          total={cards.length}
          onRestart={restart}
          onRegen={regenerate}
          enterAnim={doneAnim}
        />
      ) : cards.length > 0 ? (
        <View style={styles.cardArea}>
          <ProgressBar
            done={currentIdx + 1}
            total={totalCards}
            isType="Flash"
          />

          <View style={styles.swipeInstructions}>
            <View style={universalStyles.iconTextCon}>
              <ArrowLeftThin s={rs.font(12)} c={Colors.gold} />
              <Text style={styles.swipeHintText}>Back</Text>
            </View>
            <Text style={styles.cardCounter}>
              {currentIdx + 1} of {cards.length}
            </Text>
            <View style={universalStyles.iconTextCon}>
              <Text style={[styles.swipeHintText, { color: Colors.success }]}>
                Got it
              </Text>
              <ArrowRightThin s={rs.font(12)} c={Colors.success} />
            </View>
          </View>

          <FlashCard
            key={currentIdx}
            card={cards[currentIdx]}
            index={currentIdx}
            total={cards.length}
            onGotIt={gotIt}
            onPrev={prevCard}
          />

          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={reviewAgain}
              style={[styles.actionBtn, styles.reviewBtn]}
              activeOpacity={0.8}
            >
              <View style={universalStyles.iconTextCon}>
                <RefreshIcon s={rs.font(14)} c={Colors.gold} />
                <Text style={[styles.actionBtnText, { color: Colors.gold }]}>
                  Review Again
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={gotIt}
              style={[styles.actionBtn, styles.gotItBtn]}
              activeOpacity={0.8}
            >
              <View style={universalStyles.iconTextCon}>
                <CheckIcon s={rs.font(14)} c={Colors.success} />
                <Text style={[styles.actionBtnText, { color: Colors.success }]}>
                  Got It
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </SimpleLayout>
  );
};

export default FlashCardsScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    diffBadge: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: rs.scale(8),
      paddingVertical: rs.verticalScale(8),
      borderRadius: rs.scale(20),
    },
    cardArea: {
      flex: 1,
      paddingTop: rs.verticalScale(4),
    },
    swipeInstructions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: rs.wp(5),
      marginBottom: rs.verticalScale(14),
    },

    swipeHintText: {
      fontSize: rs.font(12),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
      opacity: 0.6,
    },
    cardCounter: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.textMuted,
    },

    actionRow: {
      flexDirection: 'row',
      gap: rs.scale(12),
      paddingHorizontal: rs.wp(5),
      paddingTop: rs.verticalScale(18),
    },
    actionBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: rs.scale(8),
      height: rs.verticalScale(52),
      borderRadius: rs.moderateScale(14),
      borderWidth: 1.5,
    },
    reviewBtn: {
      borderColor: Colors.softGoldBorder,
      backgroundColor: Colors.goldBgDark,
    },
    gotItBtn: {
      borderColor: Colors.backBorder,
      backgroundColor: Colors.successBg,
    },
    actionBtnIcon: { fontSize: rs.font(18) },
    actionBtnText: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Bold,
    },
  });
