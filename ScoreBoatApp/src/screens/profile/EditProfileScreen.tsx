import {
  Alert,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import { SimpleLayout } from '../../components/layout';
import {
  AppButton,
  AppInput,
  Card,
  EmptyView,
  Navbar,
  SectionHeader,
} from '../../components/ui';
import { goBack, rs } from '../../utils';
import { Colors, Fonts } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import { ExamChip } from '../../components/profile';
import { universalStyles } from '../../styles';
import { GradCap } from '../../assets/icons';

interface FormState {
  username: string;
  email: string;
  mobileCountryCode: string;
  mobile: string;
  activeExamId: string;
}

const INITIAL: FormState = {
  username: 'Nikhil Saini',
  email: 'mobile@gmail.com',
  mobileCountryCode: '+91',
  mobile: '',
  activeExamId: 'jee',
};

const COURSE_TITLE = 'I am Student';

interface ExamOption {
  examId: string;
  title: string;
}

const ALL_EXAMS: ExamOption[] = [
  { examId: 'jee', title: 'JEE' },
  { examId: 'upsc', title: 'UPSC' },
  { examId: 'neet', title: 'NEET' },
  { examId: 'cat', title: 'CAT' },
  { examId: 'gate', title: 'GATE' },
  { examId: 'ssc', title: 'SSC' },
];

const EditProfileScreen: FC = () => {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [dirty, setDirty] = useState(false);
  const [selectedExams, setSel] = useState<Set<string>>(
    new Set(['jee', 'upsc']),
  );
  const [saving, setSaving] = useState(false);

  const infoAnim = useRef(new Animated.Value(0)).current;
  const examAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(70, [
      Animated.timing(infoAnim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(examAnim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [examAnim, infoAnim]);

  const update = useCallback(
    <K extends keyof FormState>(key: K, val: FormState[K]) => {
      setForm(f => ({ ...f, [key]: val }));
      setDirty(true);
    },
    [],
  );

  const toggleExam = useCallback(
    (examId: string) => {
      setSel(prev => {
        const next = new Set(prev);
        if (next.has(examId)) {
          next.delete(examId);
          // If removing active exam, reset to first remaining
          if (form.activeExamId === examId) {
            const remaining = [...next];
            setForm(f => ({ ...f, activeExamId: remaining[0] ?? '' }));
          }
        } else {
          next.add(examId);
        }
        setDirty(true);
        return next;
      });
    },
    [form.activeExamId],
  );

  const setActiveExam = useCallback(
    (examId: string) => {
      update('activeExamId', examId);
    },
    [update],
  );

  const handleSave = useCallback(async () => {
    if (!form.username.trim())
      return Alert.alert('Error', 'Name cannot be empty');
    setSaving(true);
    // Simulate API call
    await new Promise<void>(resolve => setTimeout(() => resolve(), 1400));
    setSaving(false);
    setDirty(false);
    setTimeout(() => {
      goBack?.();
    }, 1800);
  }, [form]);

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        style={universalStyles.navbar}
        dirty={dirty}
        title="Edit Profile"
        textStyle={universalStyles.navBerText}
        children={!dirty && <EmptyView />}
      />
      <ScrollView
        style={[universalStyles.flex]}
        contentContainerStyle={universalStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces
      >
        <SectionHeader
          title="Personal Info"
          style={{ opacity: infoAnim }}
          woStyle={universalStyles.mrTop}
        />
        <Card enterAnim={infoAnim}>
          <AppInput
            label="Full Name"
            value={form.username}
            onChangeText={v => update('username', v)}
            // leftIcon={
            //   <Icon
            //     iconFamily="Ionicons"
            //     name="person-outline"
            //     color={Colors.textMuted}
            //     size={rs.font(14)}
            //   />
            // }
            autoCapitalize="words"
          />

          <AppInput
            label="Email"
            value={form.email}
            onChangeText={v => update('email', v)}
            // leftIcon={
            //   <Icon
            //     iconFamily="Ionicons"
            //     name="mail-outline"
            //     color={Colors.textMuted}
            //     size={rs.font(14)}
            //   />
            // }
            keyboardType="email-address"
            autoCapitalize="none"
            editable={false}
          />

          <AppInput
            label="Mobile Number"
            value={form.mobile}
            onChangeText={v => update('mobile', v)}
            // leftIcon={
            //   <Icon
            //     iconFamily="Ionicons"
            //     name="phone-portrait-outline"
            //     color={Colors.textMuted}
            //     size={rs.font(14)}
            //   />
            // }
            keyboardType="phone-pad"
            prefix="+91"
          />
        </Card>

        <SectionHeader title="Course" style={{ opacity: examAnim }} />
        <Animated.View
          style={[
            styles.courseCard,
            {
              opacity: examAnim,
              transform: [
                {
                  translateY: examAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [rs.verticalScale(20), 0],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={['transparent', Colors.gold, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.courseHairline}
          />
          <View style={styles.courseRow}>
            <View style={styles.courseIconBubble}>
              <GradCap c={Colors.gold} s={rs.font(20)} />
            </View>
            <View style={styles.mobileInputWrap}>
              <Text style={styles.courseLabel}>Current Course</Text>
              <Text style={styles.courseTitle}>{COURSE_TITLE}</Text>
            </View>
            <TouchableOpacity style={styles.changeBtn} activeOpacity={0.7}>
              <Text style={styles.changeBtnText}>Change</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <SectionHeader
          title="Exams"
          actionLabel={`${selectedExams.size} selected`}
          style={{ opacity: examAnim } as any}
        />
        <Card enterAnim={examAnim}>
          <Text style={styles.examHint}>
            Select exams you're preparing for. Mark one as Active.
          </Text>
          {ALL_EXAMS.map((exam, idx) => (
            <ExamChip
              key={exam.examId}
              exam={exam}
              selected={selectedExams.has(exam.examId)}
              isActive={form.activeExamId === exam.examId}
              onPress={() => toggleExam(exam.examId)}
              onSetActive={() => setActiveExam(exam.examId)}
              delay={idx * 55}
            />
          ))}
        </Card>

        <AppButton
          label="Save Changes"
          onPress={handleSave}
          loading={saving}
          disabled={!dirty || saving}
        />
      </ScrollView>
    </SimpleLayout>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
  mobileRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: rs.scale(10),
    marginTop: rs.verticalScale(4),
  },
  mobileInputWrap: { flex: 1 },
  courseCard: {
    backgroundColor: 'rgba(13,24,41,0.97)',
    borderRadius: rs.moderateScale(20),
    borderWidth: 1,
    borderColor: Colors.tabBorder,
    overflow: 'hidden',
    marginBottom: rs.verticalScale(20),
    shadowColor: Colors.gold,
    shadowOpacity: 0.06,
    shadowRadius: rs.scale(16),
    shadowOffset: { width: 0, height: rs.verticalScale(6) },
    elevation: 6,
  },
  courseHairline: { height: rs.verticalScale(1.5) },
  courseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: rs.scale(18),
    paddingVertical: rs.verticalScale(16),
    gap: rs.scale(14),
  },
  courseIconBubble: {
    width: rs.scale(46),
    height: rs.scale(46),
    borderRadius: rs.scale(14),
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  courseLabel: {
    fontSize: rs.font(10),
    fontFamily: Fonts.Medium,
    color: Colors.textMuted,
    marginBottom: rs.verticalScale(3),
    letterSpacing: rs.scale(0.5),
  },
  courseTitle: {
    fontSize: rs.font(15),
    fontFamily: Fonts.SemiBold,
    color: Colors.textPrimary,
  },
  changeBtn: {
    paddingVertical: rs.verticalScale(6),
    paddingHorizontal: rs.scale(12),
    borderRadius: rs.scale(20),
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    backgroundColor: 'rgba(201,168,76,0.06)',
  },
  changeBtnText: {
    fontSize: rs.font(12),
    fontFamily: Fonts.SemiBold,
    color: Colors.gold,
  },

  // Exam section
  examHint: {
    fontSize: rs.font(12),
    fontFamily: Fonts.Regular,
    color: Colors.textMuted,
    marginBottom: rs.verticalScale(14),
    lineHeight: rs.font(18),
  },

  // Save
  saveBtnWrap: { marginBottom: rs.verticalScale(12) },
});
