import React from "react";
import ProfileCard from "./ProfileCard";
import SectionHeader from "./SectionHeader";
import InfoRow from "./InfoRow";
import { formatDateUTC } from "../../admin/utils/formatted";
import type { User } from "../../types";

interface Props {
  user: User | null;
}

const AccountInformation: React.FC<Props> = ({ user }) => {
  const phoneNumber = user?.mobile
    ? `${user.mobileCountryCode ?? "91"} ${user.mobile}`
    : "—";

  return (
    <ProfileCard delay="delay-700">
      <div className="p-6 sm:p-8">
        <SectionHeader
          title="Account Information"
          subtitle="Your account details and statistics"
        />

        <div className="space-y-1">
          <InfoRow
            label="Member Since"
            value={user?.createdAt ? formatDateUTC(user.createdAt) : "—"}
          />
          <InfoRow
            label="Email"
            value={user?.email ?? "—"}
            helperText={
              !user?.email
                ? "Add email address"
                : user?.isVerified
                  ? "Email cannot be changed"
                  : "Email is not verified"
            }
          />
          <InfoRow
            label="Mobile"
            value={phoneNumber}
            helperText={
              !user?.mobile
                ? "Add mobile number"
                : user?.isMobileVerified
                  ? "Mobile number cannot be changed"
                  : "Mobile number is not verified"
            }
          />
          <InfoRow label="Current Course" value={user?.course.title ?? ""} />
          <InfoRow label="Selected Exam" value={user?.exam.title ?? ""} />
        </div>
      </div>
    </ProfileCard>
  );
};

export default AccountInformation;
