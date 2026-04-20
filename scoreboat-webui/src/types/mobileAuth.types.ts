export interface MobileRegisterData {
  mobile: string;
  mobileCountryCode?: string;
  username: string;
  isAcceptPrivacy: boolean;
}

export interface MobileLoginRequestData {
  mobile: string;
  mobileCountryCode?: string;
}

export interface MobileLoginVerifyData {
  mobile: string;
  mobileCountryCode?: string;
  otp: string;
}

export interface MobileVerificationRequestData {
  mobile: string;
  mobileCountryCode?: string;
}

export interface MobileVerifyOtpData {
  otp: string;
}

export interface MobileLoginResponse {
  success: boolean;
  data: {
    user: {
      _id: string;
      username: string;
      email?: string;
      mobile: string;
      mobileCountryCode: string;
      isMobileVerified: boolean;
      roles: string[];
      planType: string;
      isVerified: boolean;
    };
    accessToken: string;
    expiresIn: string;
    sessionId: string;
  };
  message: string;
}
