import { useCallback, useRef, useState } from 'react';
import {
  PaymentError,
  PaymentStatus,
  UseRazorpayPaymentResult,
} from './paymentInterface';
import RazorpayCheckout from 'react-native-razorpay';
import { ApiError, paymentApi, PlanType } from '../api';
import { useAuthStore } from '../store';
import { useTheme } from './useTheme';
import { Platform, StatusBar } from 'react-native';
import { Config } from '../constants';

export const useRazorpayPayment = (): UseRazorpayPaymentResult => {
  const { user } = useAuthStore.getState();
  const { Colors, isDark } = useTheme();
  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [error, setError] = useState<PaymentError | null>(null);

  const phoneWithCountryCode = user?.mobile
    ? `${user?.mobileCountryCode || '+91'}${user?.mobileCountryCode}`
    : undefined;

  const orderIdRef = useRef<string | null>(null);
  const paymentIdRef = useRef<string | null>(null);
  const paymentIdORef = useRef<string | null>(null);
  const razorpaySignatureRef = useRef<string | null>(null);

  const reset = useCallback(() => {
    setStatus('idle');
    setError(null);
    orderIdRef.current = null;
    paymentIdRef.current = null;
    paymentIdORef.current = null;
    razorpaySignatureRef.current = null;
  }, []);

  const openCheckout = useCallback(
    async (
      orderId: string,
      amount: number,
      currency: string,
      keyId: string,
      description: string,
      email?: string,
      contact?: string,
    ): Promise<'success' | 'failed' | 'cancelled'> => {
      const options = {
        description,
        image: `${Config.api.baseUrl}/assets/images/scoreboat.png`,
        currency,
        key: keyId,
        amount: amount,
        name: 'ScoreBoat',
        order_id: orderId,
        prefill: {
          email: email ?? user?.email ?? '',
          contact: contact ?? phoneWithCountryCode ?? '',
          name: user?.username ?? 'ScoreBoat User',
        },
        theme: {
          color: Colors.gold,
          backdrop_color: Colors.bgDarkBlue,
        },
        modal: {
          backdropclose: false,
          animation: true,
          statusBarTranslucent: true,
          handleBackButton: true,
        },
      };

      StatusBar.setBarStyle(isDark ? 'light-content' : 'dark-content', true);
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor(Colors.gold, true);
      }

      return new Promise(resolve => {
        RazorpayCheckout.open(options)
          .then(
            (data: {
              razorpay_payment_id: string;
              razorpay_order_id: string;
              razorpay_signature: string;
            }) => {
              paymentIdRef.current = data.razorpay_payment_id;
              razorpaySignatureRef.current = data.razorpay_signature;
              StatusBar.setBarStyle(
                isDark ? 'light-content' : 'dark-content',
                true,
              );
              if (Platform.OS === 'android') {
                StatusBar.setBackgroundColor(Colors.gold, true);
              }
              resolve('success');
            },
          )
          .catch((err: { code: number; description: string }) => {
            StatusBar.setBarStyle(
              isDark ? 'light-content' : 'dark-content',
              true,
            );
            if (Platform.OS === 'android') {
              StatusBar.setBackgroundColor(Colors.gold, true);
            }

            // Razorpay: code 0 = network, code 1 = user dismissed
            const isCancelled =
              err.description?.toLowerCase().includes('cancel') ||
              err.description?.toLowerCase().includes('dismiss') ||
              err.code === 1;
            resolve(isCancelled ? 'cancelled' : 'failed');
          });
      });
    },
    [Colors, isDark, phoneWithCountryCode, user?.email, user?.username],
  );

  const runPaymentFlow = useCallback(
    async (
      orderId: string,
      amount: number,
      currency: string,
      keyId: string,
      planName: string,
      paymentId: string,
      email?: string,
      contact?: string,
    ) => {
      setStatus('processing');

      const outcome = await openCheckout(
        orderId,
        amount,
        currency,
        keyId,
        `Upgrade to ${planName}`,
        email,
        contact,
      );

      if (outcome === 'success') {
        setStatus('verifying');
        try {
          await paymentApi.verifyPayment({
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentIdRef.current!,
            razorpay_signature: razorpaySignatureRef.current!,
            paymentId,
          });
          setStatus('success');
        } catch (e) {
          const ae = e as ApiError;
          await paymentApi
            .handleFailure({
              paymentId,
              reason: ae.userMessage ?? 'Verify failed',
            })
            .catch(() => {});

          setError({
            code: 'VERIFY_FAILED',
            message:
              ae.userMessage ?? 'Payment verification failed. Contact support.',
            raw: e,
          });
          setStatus('failed');
        }
      } else if (outcome === 'cancelled') {
        await paymentApi.cancelPayment({ paymentId }).catch(() => {});
        setError({
          code: 'PAYMENT_CANCELLED',
          message: 'Payment was cancelled.',
        });
        setStatus('cancelled');
      } else {
        await paymentApi
          .handleFailure({ paymentId, reason: 'User payment failed' })
          .catch(() => {});
        setError({
          code: 'PAYMENT_FAILED',
          message: 'Payment could not be completed. Please try again.',
        });
        setStatus('failed');
      }
    },
    [openCheckout],
  );

  const initiate = useCallback(
    async (planType: PlanType, promoCode?: string) => {
      setStatus('creating');
      setError(null);
      orderIdRef.current = null;
      paymentIdRef.current = null;
      paymentIdORef.current = null;

      const hasEmail = Boolean(user?.email);
      const hasMobile = Boolean(phoneWithCountryCode);
      const hasUsername = Boolean(user?.username);

      if (!hasUsername || (!hasEmail && !hasMobile)) {
        setError({
          code: 'UNAUTHORIZED',
          message: 'Please login to continue',
        });
        setStatus('failed');
        return;
      }

      try {
        const res = await paymentApi.createOrder({
          planType: planType,
          email: user?.email,
          mobile: phoneWithCountryCode,
          promoCode,
        });

        if (res.data.success && res.data.data) {
          const data = res.data?.data as {
            orderId: string;
            amount: number;
            currency: string;
            keyId: string;
            paymentId: string;
            planName: string;
            email?: string;
            contact?: string;
          };

          if (!data?.orderId || !data?.paymentId)
            throw new Error('Invalid order response');

          orderIdRef.current = data.orderId;
          paymentIdORef.current = data.paymentId;

          await runPaymentFlow(
            data.orderId,
            data.amount,
            data.currency,
            data.keyId,
            data.planName,
            data.paymentId,
            data.email,
            data.contact,
          );
        }
      } catch (e) {
        if (status !== 'failed' && status !== 'cancelled') {
          const ae = e as ApiError;
          const isNetwork = ae?.isNetworkError;
          setError({
            code: isNetwork ? 'NETWORK_ERROR' : 'ORDER_CREATE_FAILED',
            message:
              ae?.userMessage ??
              'Could not start payment. Check your connection.',
            raw: e,
          });
          setStatus('failed');
        }
      }
    },
    [phoneWithCountryCode, runPaymentFlow, status, user?.email, user?.username],
  );

  const retry = useCallback(async () => {
    if (!paymentIdORef.current) return;
    setStatus('creating');
    setError(null);

    try {
      const res = await paymentApi.retryPayment({
        paymentId: paymentIdORef.current,
      });
      const data = res.data?.data as {
        orderId: string;
        amount: number;
        currency: string;
        keyId: string;
        planName: string;
        paymentId: string;
        retryAttempt: string;
        email?: string;
        contact?: string;
      };

      orderIdRef.current = data.orderId;
      paymentIdORef.current = data.paymentId;

      await runPaymentFlow(
        data.orderId,
        data.amount,
        data.currency,
        data.keyId,
        data.planName,
        data.paymentId,
        data.email,
        data.contact,
      );
    } catch (e) {
      const ae = e as ApiError;
      setError({
        code: 'ORDER_CREATE_FAILED',
        message: ae?.userMessage ?? 'Could not retry payment.',
        raw: e,
      });
      setStatus('failed');
    }
  }, [runPaymentFlow]);

  return { initiate, retry, status, error, reset };
};
