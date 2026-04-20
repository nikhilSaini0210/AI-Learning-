import {
  Animated,
  Easing,
  RefreshControl,
  ScrollView,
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
  CardWrap,
  Divider,
  Hero,
  LegalCard,
  MoreCard,
  PlanCard,
  SettingsCard,
  SocialCard,
  Stats,
  VerifiedBox,
} from '../../components/profile';
import { InfoRow, Navbar, SectionHeader } from '../../components/ui';
import { ERRORS, getApiError, rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import {
  useApi,
  useAuth,
  useDeviceInfo,
  useFeedbackModal,
  useGoogleSignIn,
  useInputModal,
  useMessageStatus,
  useTheme,
  useToast,
} from '../../hooks';
import { Course, Exam, userApi } from '../../api';
import { TabScreenProps } from '../../context';
import {
  BookshelfIcon,
  EmailIcon,
  GradCap,
  LogoutIcon,
  PhoneIcon,
  TargetIcon,
} from '../../assets/icons';
import { LoadingModal, SelectModal } from '../../components/modal';
import {
  addEmail,
  addExamAndCourse,
  addMobileNum,
  fetchCourses,
  fetchExams,
  resendEmailOtp,
  resendMobileOtp,
  verifyEmailOtp,
  verifyMobileOtp,
} from './helper';
import { universalStyles } from '../../styles';

const ProfileScreen: FC<TabScreenProps> = () => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const { feedbackModal } = useFeedbackModal();
  const { inputModal, hideInputModal } = useInputModal();
  const { clearMessageStatus, ms, resetDefaultValue } = useMessageStatus();
  const { appVersion, buildNumber } = useDeviceInfo();
  const [phone, setPhone] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'exam' | 'course' | null>(null);
  const [selectLoading, setSelectLoading] = useState(false);
  const [selectError, setSelectError] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [floading, setFLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { signOut } = useGoogleSignIn();

  const planAnim = useRef(new Animated.Value(0)).current;
  const acctAnim = useRef(new Animated.Value(0)).current;
  const settAnim = useRef(new Animated.Value(0)).current;
  const socialAnim = useRef(new Animated.Value(0)).current;
  const legalAnim = useRef(new Animated.Value(0)).current;
  const moreAnim = useRef(new Animated.Value(0)).current;
  const dangerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(70, [
      Animated.timing(planAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(acctAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(settAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(socialAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(legalAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(moreAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(dangerAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [
    acctAnim,
    dangerAnim,
    legalAnim,
    moreAnim,
    planAnim,
    settAnim,
    socialAnim,
  ]);

  const { loading: profileLoading, execute: fetchProfile } = useApi(
    useCallback(() => userApi.getProfile(), []),
    {
      immediate: true,
      errorToast: true,
      onSuccess: useCallback(() => {
        setRefreshing(false);
      }, []),
    },
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProfile();
  }, [fetchProfile]);

  const handleVerifyMobileOtp = useCallback(
    async (val: string) => {
      if (!phone && !val) {
        toast.error('Mobile number is required.');
        return;
      }
      clearMessageStatus();
      const r = await verifyMobileOtp({
        mobile: phone,
        otp: val,
        mobileCountryCode: '+91',
      });
      if (r) {
        setPhone('');
        hideInputModal();
      }
    },
    [clearMessageStatus, hideInputModal, phone, toast],
  );

  const handleAddMobile = useCallback(
    async (v: string) => {
      const r = await addMobileNum(v);
      if (r) {
        ms.dV(v);
        hideInputModal();
        clearMessageStatus();
        inputModal.otp({
          title: 'Verify OTP',
          subtitle: 'Enter the 6-digit code sent to your phone',
          otpLength: 6,
          onResend: async () => {
            clearMessageStatus();
            await resendMobileOtp({ mobile: phone ?? v });
          },
          resendLabel: `Didn't receive it?`,
          onConfirm: val => handleVerifyMobileOtp(val),
          isSent: true,
          confirmLabel: 'Verify',
        });
      }
    },
    [
      clearMessageStatus,
      handleVerifyMobileOtp,
      hideInputModal,
      inputModal,
      ms,
      phone,
    ],
  );

  const handleResendMobileOtp = useCallback(
    async (v: string) => {
      clearMessageStatus();
      const r = await resendMobileOtp({ mobile: v });
      if (r) {
        ms.dV(v);
        hideInputModal();
        inputModal.otp({
          title: 'Verify OTP',
          subtitle: 'Enter the 6-digit code sent to your phone',
          otpLength: 6,
          onResend: async () => {
            clearMessageStatus();
            await resendMobileOtp({ mobile: phone ?? v });
          },
          resendLabel: `Didn't receive it?`,
          onConfirm: val => handleVerifyMobileOtp(val),
          isSent: true,
          confirmLabel: 'Verify',
        });
      }
    },
    [
      clearMessageStatus,
      handleVerifyMobileOtp,
      hideInputModal,
      inputModal,
      ms,
      phone,
    ],
  );

  const handleMobile = useCallback(() => {
    clearMessageStatus();
    setPhone('');
    resetDefaultValue();
    inputModal.input({
      inputType: 'mobile',
      title: 'Add phone number',
      value: user?.mobile ?? '',
      subtitle: `A 6-digit OTP will be sent via WhatsApp or SMS`,
      icon: <PhoneIcon s={rs.font(28)} c={Colors.gold} />,
      inputLabel: 'Phone number',
      confirmLabel: 'Send OTP',
      onConfirm: value => {
        setPhone(value);

        if (user?.mobile) {
          handleResendMobileOtp(value ?? user?.mobile);
        } else {
          handleAddMobile(value);
        }
      },
    });
  }, [
    clearMessageStatus,
    handleAddMobile,
    handleResendMobileOtp,
    inputModal,
    resetDefaultValue,
    user?.mobile,
    Colors,
  ]);

  const handleVerifyEmailOtp = useCallback(
    async (val: string) => {
      if (!val) {
        toast.error('OTP is required.');
        return;
      }
      clearMessageStatus();
      const r = await verifyEmailOtp(val);
      if (r) {
        setPhone('');
        hideInputModal();
      }
    },
    [clearMessageStatus, hideInputModal, toast],
  );

  const handleResendEmailOtp = useCallback(
    async (v: string) => {
      clearMessageStatus();
      const r = await resendEmailOtp(v ?? phone);
      if (r) {
        ms.dV(v);
        hideInputModal();
        inputModal.otp({
          title: 'Verify OTP',
          subtitle: 'Enter the 6-digit code sent to your email address',
          otpLength: 6,
          onResend: async () => {
            clearMessageStatus();
            await resendEmailOtp(phone ?? v);
          },
          resendLabel: `Didn't receive it?`,
          onConfirm: val => handleVerifyEmailOtp(val),
          isSent: true,
          confirmLabel: 'Verify',
        });
      }
    },
    [
      clearMessageStatus,
      handleVerifyEmailOtp,
      hideInputModal,
      inputModal,
      ms,
      phone,
    ],
  );

  const handleAddEmail = useCallback(
    async (v: string) => {
      const r = await addEmail(v);
      if (r) {
        ms.dV(v);
        hideInputModal();
        clearMessageStatus();
        inputModal.otp({
          title: 'Verify OTP',
          subtitle: 'Enter the 6-digit code sent to your email address',
          otpLength: 6,
          onResend: async () => {
            clearMessageStatus();
            await resendEmailOtp(phone ?? v);
          },
          resendLabel: `Didn't receive it?`,
          onConfirm: val => handleVerifyEmailOtp(val),
          isSent: true,
          confirmLabel: 'Verify',
        });
      }
    },
    [
      clearMessageStatus,
      handleVerifyEmailOtp,
      hideInputModal,
      inputModal,
      ms,
      phone,
    ],
  );

  const handleEmail = useCallback(() => {
    clearMessageStatus();
    setPhone('');
    resetDefaultValue();
    inputModal.input({
      inputType: 'email',
      title: 'Add Email Address',
      value: user?.email ?? '',
      subtitle: `A 6-digit OTP will be sent via Email`,
      icon: <EmailIcon s={rs.font(28)} c={Colors.gold} />,
      inputLabel: 'Email address',
      confirmLabel: 'Send OTP',
      onConfirm: value => {
        setPhone(value);
        if (user?.email) {
          handleResendEmailOtp(value ?? user?.email);
        } else {
          handleAddEmail(value);
        }
      },
    });
  }, [
    clearMessageStatus,
    handleAddEmail,
    handleResendEmailOtp,
    inputModal,
    resetDefaultValue,
    user?.email,
    Colors,
  ]);

  const handleCourse = useCallback(async () => {
    setShowModal(true);
    setModalType('course');
    setSelectError('');
    setCourses([]);
    setSelectedCourse(user?.course ?? null);
    setSelectLoading(true);
    const res = await fetchCourses();
    if (res?.success) {
      setCourses(res?.courses);
    } else {
      setSelectError(res?.message ?? '');
    }
    setSelectLoading(false);
  }, [user?.course]);

  const handleExam = useCallback(async () => {
    setShowModal(true);
    setModalType('exam');
    setSelectError('');
    setExams([]);
    setSelectedExam(user?.exam ?? null);
    setSelectLoading(true);
    const res = await fetchExams(
      selectedCourse?.courseId ?? user?.course.courseId ?? 'student',
    );
    if (res?.success) {
      setExams(res?.exams);
    } else {
      setSelectError(res?.message ?? '');
    }
    setSelectLoading(false);
  }, [selectedCourse, user?.course, user?.exam]);

  const onConfirmCourse = useCallback(() => {
    setShowModal(false);
    setModalType(null);
    handleExam();
  }, [handleExam]);

  const onConfirmExam = useCallback(async () => {
    const selCor = selectedCourse ?? user?.course;
    if (!selectedExam || !selCor) {
      toast.error('Please select exam and course');
      return;
    }
    setFLoading(true);
    const r = await addExamAndCourse({
      exam: selectedExam,
      course: selCor,
    });
    if (r?.success) {
      setShowModal(false);
      setModalType(null);
      setSelectError('');
      setSelectedCourse(null);
      setSelectedExam(null);
      feedbackModal.success({
        reason: r.message,
        actionLabel: 'OK',
      });
    } else {
      feedbackModal.error({
        reason: r?.message,
      });
    }
    setFLoading(false);
  }, [feedbackModal, selectedCourse, selectedExam, toast, user]);

  const handleSignOut = useCallback(async () => {
    try {
      setFLoading(true);
      await signOut();
      await logout();
      toast.success('You have been logged out successfully.');
    } catch (err) {
      const error = getApiError(err);
      if (!error) {
        toast.error(ERRORS.SOMETHING_WRONG.message);
        return;
      }
      toast.error(error.userMessage ?? ERRORS.LOGOUT_FAILED.message);
    } finally {
      setFLoading(false);
    }
  }, [logout, signOut, toast]);

  // const handleDeleteAcct = useCallback(async () => {
  //   await revokeAccess();
  //   await logout();
  // }, [logout, revokeAccess]);

  // const onEdit = () => {
  //   navigate(routes.EditProfile);
  // };

  const uniqueExams = Array.from(
    new Map(user?.exams.map(e => [e.examId, e])).values(),
  );

  return (
    <SimpleLayout isScrollable={false}>
      <Navbar
        isBack={false}
        title="Profile"
        style={universalStyles.navbar}
        // children={
        //   <TouchableOpacity
        //     style={styles.editBtn}
        //     activeOpacity={0.7}
        //     onPress={onEdit}
        //   >
        //     <EditIcon s={rs.font(12)} />
        //     <Text style={styles.editLabel}>Edit</Text>
        //   </TouchableOpacity>
        // }
      />
      <ScrollView
        style={universalStyles.flex}
        contentContainerStyle={[universalStyles.scrollContent]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.gold}
            colors={[Colors.gold]}
          />
        }
      >
        <Hero />
        <Stats />

        <SectionHeader
          title="Active Plan"
          // actionLabel="History"
          // onAction={() => {}}
          style={{ opacity: planAnim }}
        />
        <PlanCard enterAnim={planAnim} />

        <SectionHeader title="Account" style={{ opacity: acctAnim }} />
        <CardWrap enterAnim={acctAnim}>
          <InfoRow
            icon={<EmailIcon s={rs.font(17)} c={Colors.gold} />}
            label="Email"
            value={user?.email}
            onPress={!user?.isVerified ? handleEmail : undefined}
            right={
              !user?.isVerified ? (
                <VerifiedBox
                  isExits={!!user?.email}
                  isVerified={user?.isVerified}
                />
              ) : undefined
            }
          />
          <Divider />
          <InfoRow
            icon={<PhoneIcon s={rs.font(17)} c={Colors.gold} />}
            label="Mobile"
            value={
              user?.mobile
                ? `${user?.mobileCountryCode} ${user?.mobile}`
                : 'Not added'
            }
            onPress={!user?.isMobileVerified ? handleMobile : undefined}
            right={
              !user?.isMobileVerified ? (
                <VerifiedBox
                  isExits={!!user?.mobile}
                  isVerified={user?.isMobileVerified}
                />
              ) : undefined
            }
          />
          <Divider />
          <InfoRow
            icon={<GradCap s={rs.font(17)} c={Colors.gold} />}
            label="Course"
            value={user?.course.title}
            onPress={handleCourse}
          />
          <Divider />
          <InfoRow
            icon={<TargetIcon s={rs.font(17)} c={Colors.error} />}
            label="Active Exam"
            value={user?.exam.title}
            onPress={handleExam}
          />
          <Divider />
          <View style={styles.examsRow}>
            <View style={styles.examsIcon}>
              <BookshelfIcon s={rs.font(17)} c={Colors.gold} />
            </View>
            <View style={styles.examCon}>
              <Text style={styles.examsRowLabel}>All Exams</Text>
              <View style={styles.examChips}>
                {uniqueExams.map(e => (
                  <View key={e.examId} style={styles.examChip}>
                    <Text style={styles.examChipText}>{e.title}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </CardWrap>

        <SectionHeader title="Settings" style={{ opacity: settAnim }} />
        <SettingsCard enterAnim={settAnim} />

        <SectionHeader title="Social" style={{ opacity: socialAnim }} />
        <SocialCard enterAnim={socialAnim} />

        <SectionHeader title="Legal" style={{ opacity: legalAnim }} />
        <LegalCard enterAnim={legalAnim} />

        <SectionHeader title="More" style={{ opacity: moreAnim }} />
        <MoreCard enterAnim={moreAnim} />

        <CardWrap enterAnim={dangerAnim}>
          <InfoRow
            icon={<LogoutIcon s={rs.font(17)} c={Colors.gold} />}
            label="Log Out"
            onPress={handleSignOut}
          />
          {/* <Divider />
        <InfoRow
          icon={<DeleteIcon s={rs.font(17)} c={Colors.error} />}
          label="Delete Account"
          onPress={handleDeleteAcct}
          destructive
        /> */}
        </CardWrap>

        <Animated.Text style={[styles.version, { opacity: dangerAnim }]}>
          ScoreBoat v{appVersion} ({buildNumber})
        </Animated.Text>

        {modalType === 'course' ? (
          <SelectModal<Course>
            visible={showModal}
            onClose={() => {
              setSelectedCourse(null);
              setModalType(null);
              setShowModal(false);
            }}
            title="Select Course"
            subtitle="Choose the course you want to practice"
            data={courses}
            keyExtractor={item => item.courseId}
            labelExtractor={item => item.title}
            selectedKeys={selectedCourse ? [selectedCourse.courseId] : []}
            onSelect={item => setSelectedCourse(item)}
            onConfirm={onConfirmCourse}
            confirmLabel="Save"
            selectLoading={selectLoading}
            emptyMessage={selectError}
          />
        ) : (
          <SelectModal<Exam>
            visible={showModal}
            onClose={() => {
              setSelectedCourse(null);
              setSelectedExam(null);
              setModalType(null);
              setShowModal(false);
            }}
            title="Select Exam"
            subtitle="Choose the exam you want to prepare for"
            data={exams}
            keyExtractor={item => item.examId}
            labelExtractor={item => item.title}
            selectedKeys={selectedExam ? [selectedExam.examId] : []}
            onSelect={item => setSelectedExam(item)}
            onConfirm={onConfirmExam}
            confirmLabel="Save"
            selectLoading={selectLoading}
            emptyMessage={selectError}
            searchable={true}
          />
        )}
      </ScrollView>
      <LoadingModal visible={profileLoading || floading} />
    </SimpleLayout>
  );
};

export default ProfileScreen;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    editBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: rs.scale(5),
      paddingVertical: rs.verticalScale(6),
      paddingHorizontal: rs.scale(12),
      borderRadius: rs.moderateScale(20),
      borderWidth: 1,
      borderColor: Colors.softGoldBorder,
      backgroundColor: Colors.goldBg,
    },
    editLabel: {
      fontSize: rs.font(10),
      fontFamily: Fonts.SemiBold,
      color: Colors.gold,
    },
    examsRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingVertical: rs.verticalScale(13),
      paddingRight: rs.scale(16),
    },
    examsIcon: {
      width: rs.scale(36),
      height: rs.scale(36),
      borderRadius: rs.scale(10),
      backgroundColor: Colors.courseBgR,
      borderWidth: 1,
      borderColor: Colors.courseBorderR,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: rs.scale(16),
      marginTop: rs.verticalScale(2),
    },
    examsRowLabel: {
      fontSize: rs.font(14),
      fontFamily: Fonts.Medium,
      color: Colors.textPrimary,
      marginBottom: rs.verticalScale(8),
    },
    examCon: { flex: 1, marginLeft: rs.scale(12) },
    examChips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: rs.scale(6),
    },
    examChip: {
      backgroundColor: Colors.examPillBg,
      borderWidth: 1,
      borderColor: Colors.examPillBorder,
      borderRadius: rs.scale(20),
      paddingHorizontal: rs.scale(10),
      paddingVertical: rs.verticalScale(3),
    },
    examChipText: {
      fontSize: rs.font(11),
      fontFamily: Fonts.Medium,
      color: Colors.textSecondary,
    },

    version: {
      textAlign: 'center',
      fontSize: rs.font(11),
      fontFamily: Fonts.Regular,
      color: Colors.textMuted,
      marginBottom: rs.verticalScale(8),
    },
  });
