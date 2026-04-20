import { useCallback, useRef, useState } from 'react';
import { CouponStatus, UseCouponResult } from './interface';
import { ValidateCouponResponse } from '../api';
import { couponApi } from '../api/couponApi';

export const useCoupon = (
  planId: string,
  originalPrice: number,
): UseCouponResult => {
  const [code, setCodeRaw] = useState('');
  const [status, setStatus] = useState<CouponStatus>('idle');
  const [discount, setDiscount] = useState<ValidateCouponResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const applyRef = useRef(false);

  const setCode = useCallback(
    (v: string) => {
      const clean = v.toUpperCase().replace(/\s/g, '').slice(0, 20);
      setCodeRaw(clean);
      if (status === 'valid' || status === 'invalid' || status === 'error') {
        setStatus('idle');
        setDiscount(null);
        setErrorMsg(null);
      }
    },
    [status],
  );

  const apply = useCallback(async () => {
    const trimmed = code.trim();

    if (!trimmed) {
      setErrorMsg('Please enter a coupon code.');
      setStatus('invalid');
      return;
    }

    if (!planId) {
      setErrorMsg('Please select a plan first.');
      setStatus('error');
      return;
    }

    if (applyRef.current) return;
    applyRef.current = true;

    setStatus('validating');
    setErrorMsg(null);
    setDiscount(null);

    try {
      const res = await couponApi.validate({ code: trimmed, planId });

      if (res.data.success && res?.data.data) {
        const data = res.data?.data;
        setDiscount(data);
        setStatus('valid');
      } else {
        setErrorMsg(res.data.message || 'Invalid or expired coupon code.');
        setStatus('invalid');
      }
    } catch (err: any) {
      const isNetwork = err?.isNetworkError;
      setErrorMsg(
        isNetwork
          ? 'No internet connection. Please check your network.'
          : err?.userMessage ?? 'Could not validate coupon. Please try again.',
      );
      setStatus('error');
    } finally {
      applyRef.current = false;
    }
  }, [code, planId]);

  const reset = useCallback(() => {
    setCodeRaw('');
    setStatus('idle');
    setDiscount(null);
    setErrorMsg(null);
  }, []);

  const isValid = status === 'valid' && discount !== null;
  const finalPrice = isValid ? discount!.finalPrice : originalPrice;
  const savings = isValid ? discount!.savings : 0;
  const couponCode = isValid ? code.trim() : undefined;

  return {
    code,
    setCode,
    apply,
    reset,
    status,
    isLoading: status === 'validating',
    discount,
    finalPrice,
    savings,
    couponCode,
    errorMsg,
  };
};
