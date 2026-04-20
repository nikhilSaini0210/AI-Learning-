import React from "react";
import Card from "../ui/Card";
import {
  Ban,
  Calendar,
  Clock,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  MailIcon,
  Shield,
  Unlock,
  UserIcon,
} from "lucide-react";
import InfoRow from "../ui/InfoRow";
import Badge from "../ui/Badge";
import type { User } from "../../types";
import Button from "../ui/Button";
import { formatDateUTC } from "../../utils/formatted";

interface Props {
  user: User;
  onTemporaryBlock?: () => void;
  onTemporaryUnblock?: () => void;
  onPermanentBlock?: () => void;
  onPermanentUnblock?: () => void;
  permanentBlockedLoading?: boolean;
  temporaryBlockedLoading?: boolean;
}

const AccountInformation: React.FC<Props> = ({
  user,
  onTemporaryBlock,
  onTemporaryUnblock,
  onPermanentBlock,
  onPermanentUnblock,
  permanentBlockedLoading,
  temporaryBlockedLoading,
}) => {
  return (
    <Card className="p-6 relative">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
        <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        Account Information
      </h3>

      <dl className="space-y-2 mb-10">
        <InfoRow
          label="User ID"
          value={user._id}
          icon={<UserIcon className="w-4 h-4" />}
        />

        {user.email && (
          <InfoRow
            label="Email"
            value={user.email}
            icon={<Mail className="w-4 h-4" />}
          />
        )}

        {user.mobile && (
          <InfoRow
            label="Mobile Number"
            value={`${user.mobileCountryCode} ${user.mobile}`}
            icon={<Mail className="w-4 h-4" />}
          />
        )}

        <InfoRow label="Provider" value={user.provider} />

        {user.googleId && <InfoRow label="Google ID" value={user.googleId} />}

        {user.course?.courseId && (
          <InfoRow
            label="Course"
            value={
              <Badge variant="info" className="px-3 py-1.5">
                <GraduationCap className="w-3 h-3 mr-1" />
                {user.course.title}
              </Badge>
            }
          />
        )}

        {user.exam?.examId && (
          <InfoRow
            label="Exam"
            value={
              <Badge variant="secondary" className="px-3 py-1.5">
                <FileText className="w-3 h-3 mr-1" />
                {user.exam.title}
              </Badge>
            }
          />
        )}
        {user.isBlocked && (
          <InfoRow
            label="Blocked Status"
            value={
              <div className="flex flex-col gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-3">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={user.isPermanentlyBlocked ? "danger" : "warning"}
                    className="px-3 py-1.5 flex items-center"
                  >
                    {user.isPermanentlyBlocked ? (
                      <Ban className="w-3.5 h-3.5 mr-1.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    {user.isPermanentlyBlocked
                      ? "Permanently Blocked"
                      : "Temporarily Blocked"}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-400">
                  {user.blockedBy && (
                    <span className="flex items-center gap-1">
                      <UserIcon className="w-3.5 h-3.5" />
                      {user.blockedBy.username}
                    </span>
                  )}

                  {user.blockedBy && (
                    <span className="flex items-center gap-1">
                      <MailIcon className="w-3.5 h-3.5" />
                      {user.blockedBy.email}
                    </span>
                  )}

                  {user.isPermanentlyBlocked && user.permanentBlockedAt && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Since: {formatDateUTC(user.permanentBlockedAt)}
                    </span>
                  )}

                  {user.isTemporarilyBlocked && user.temporaryBlockedUntil && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Until: {formatDateUTC(user.temporaryBlockedUntil)}
                    </span>
                  )}
                </div>

                {user.blockReason && (
                  <div className="pt-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Reason:</span>{" "}
                    {user.blockReason}
                  </div>
                )}
              </div>
            }
          />
        )}
      </dl>

      <div className="flex justify-end gap-3 absolute bottom-4 right-4">
        <Button
          variant={
            user.isPermanentlyBlocked
              ? "secondary"
              : user.isTemporarilyBlocked
                ? "success"
                : "warning"
          }
          onClick={
            user.isTemporarilyBlocked ? onTemporaryUnblock : onTemporaryBlock
          }
          disabled={
            user.isPermanentlyBlocked ||
            permanentBlockedLoading ||
            temporaryBlockedLoading
          }
          className="flex items-center gap-2"
        >
          {temporaryBlockedLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              {user.isTemporarilyBlocked ? (
                <Unlock className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
              {user.isTemporarilyBlocked
                ? "Unblock Temporary"
                : "Temporary Block"}
            </>
          )}
        </Button>

        <Button
          variant={user.isPermanentlyBlocked ? "success" : "danger"}
          onClick={
            user.isPermanentlyBlocked ? onPermanentUnblock : onPermanentBlock
          }
          disabled={permanentBlockedLoading || temporaryBlockedLoading}
          className="flex items-center gap-2"
        >
          {permanentBlockedLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              {user.isPermanentlyBlocked ? (
                <Unlock className="w-4 h-4" />
              ) : (
                <Ban className="w-4 h-4" />
              )}
              {user.isPermanentlyBlocked
                ? "Unblock Permanently"
                : "Permanent Block"}
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};

export default AccountInformation;
