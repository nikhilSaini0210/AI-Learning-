import React from "react";
import ProfileCard from "./ProfileCard";
import type { User } from "../../types";
import { CircleCheck, CircleX, Mail, Smartphone } from "lucide-react";
import Button from "../ui/Button";

interface Props {
  user: User;
  onChangePassword: (isChange: boolean) => void;
  onAddMobile?: () => void;
  onAddEmail?: () => void;
  onVerifyMobile?: () => void;
  onVerifyEmail?: () => void;
}

const ManageProfile: React.FC<Props> = ({
  user,
  onChangePassword,
  onAddEmail,
  onAddMobile,
  onVerifyEmail,
  onVerifyMobile,
}) => {
  const isVerifiedUser = user.isVerified || user.isMobileVerified;

  return (
    <ProfileCard delay="delay-100">
      <div className="p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="relative group">
            <div
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center
                             text-white text-4xl sm:text-5xl font-bold
                             bg-linear-to-br from-indigo-500 to-purple-600
                             shadow-xl transition-all duration-500 group-hover:scale-110 
                             group-hover:rotate-6 group-hover:shadow-2xl"
              aria-hidden
            >
              {user?.username?.charAt(0) ?? "U"}
            </div>
            <div
              className={`absolute -bottom-1 right-0 w-10 h-10 rounded-full 
                              border-4 border-white dark:border-gray-800 flex items-center 
                              justify-center shadow-lg transition-all duration-300
                              group-hover:scale-110 ${isVerifiedUser ? "bg-green-700 dark:bg-green-900" : "bg-yellow-700 dark:bg-yellow-800"}`}
            >
              {isVerifiedUser ? (
                <CircleCheck className="w-5 h-5 text-white" />
              ) : (
                <CircleX className="w-5 h-5 text-white" />
              )}
            </div>
          </div>

          <div className="flex-1 min-w-0 text-center sm:text-left">
            <h2
              className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white 
                             mb-2 truncate transition-colors duration-300 
                             hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              {user?.username ?? "Unknown User"}
            </h2>

            <div className="flex flex-wrap items-center gap-3 justify-center sm:justify-start">
              {/* ================= MOBILE ================= */}
              {!user?.mobile ? (
                <button
                  onClick={onAddMobile}
                  className="group flex items-center gap-2 px-4 py-2 rounded-full
                    bg-gradient-to-r from-indigo-500/10 to-indigo-400/5
                    text-indigo-600 dark:text-indigo-300
                    border border-indigo-200/70 dark:border-indigo-700/60
                    backdrop-blur-md
                    text-sm font-semibold
                    transition-all duration-300
                    hover:shadow-lg hover:-translate-y-0.5
                    hover:border-indigo-400 dark:hover:border-indigo-500"
                >
                  <Smartphone className="w-4 h-4 transition-transform group-hover:scale-110" />
                  Add Mobile
                </button>
              ) : user?.isMobileVerified ? (
                <div
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full
                    bg-green-50/70 dark:bg-green-900/30
                    border border-green-200/60 dark:border-green-700/50
                    text-green-700 dark:text-green-300
                    text-sm font-medium
                    shadow-sm backdrop-blur-md"
                >
                  <Smartphone className="w-4 h-4 opacity-80" />
                  <span>
                    {user.mobileCountryCode} {user.mobile}
                  </span>
                  <CircleCheck className="w-4 h-4 text-green-500" />
                </div>
              ) : (
                <button
                  onClick={onVerifyMobile}
                  className="group flex items-center gap-2 px-4 py-2 rounded-full
                    bg-yellow-50/70 dark:bg-yellow-900/30
                    border border-yellow-200/70 dark:border-yellow-700/60
                    text-yellow-700 dark:text-yellow-300
                    text-sm font-semibold
                    backdrop-blur-md
                    transition-all duration-300
                    hover:shadow-lg hover:-translate-y-0.5"
                >
                  <Smartphone className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span>
                    {user.mobileCountryCode} {user.mobile}
                  </span>
                  <span className="font-semibold">Verify</span>
                </button>
              )}

              {/* ================= EMAIL ================= */}
              {!user?.email ? (
                <button
                  onClick={onAddEmail}
                  className="group flex items-center gap-2 px-4 py-2 rounded-full
                    bg-gradient-to-r from-indigo-500/10 to-indigo-400/5
                    text-indigo-600 dark:text-indigo-300
                    border border-indigo-200/70 dark:border-indigo-700/60
                    backdrop-blur-md
                    text-sm font-semibold
                    transition-all duration-300
                    hover:shadow-lg hover:-translate-y-0.5"
                >
                  <Mail className="w-4 h-4 transition-transform group-hover:scale-110" />
                  Add Email
                </button>
              ) : user?.isVerified ? (
                <div
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full
                    bg-green-50/70 dark:bg-green-900/30
                    border border-green-200/60 dark:border-green-700/50
                    text-green-700 dark:text-green-300
                    text-sm font-medium
                    shadow-sm backdrop-blur-md"
                >
                  <Mail className="w-4 h-4 opacity-80" />
                  <span>{user.email}</span>
                  <CircleCheck className="w-4 h-4 text-green-500" />
                </div>
              ) : (
                <button
                  onClick={onVerifyEmail}
                  className="group flex items-center gap-2 px-4 py-2 rounded-full
                  bg-yellow-50/70 dark:bg-yellow-900/30
                  border border-yellow-200/70 dark:border-yellow-700/60
                  text-yellow-700 dark:text-yellow-300
                  text-sm font-semibold
                  backdrop-blur-md
                  transition-all duration-300
                  hover:shadow-lg hover:-translate-y-0.5"
                >
                  <Mail className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span>{user.email}</span>
                  <span className="font-semibold">Verify</span>
                </button>
              )}
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => {
              onChangePassword(true);
            }}
            className="mt-4 sm:mt-0 duration-300 hover:scale-105 
                           active:scale-95
                       bg-linear-to-r from-indigo-500 to-purple-600 
                       hover:from-indigo-600 hover:to-purple-700 
                      text-white rounded-lg font-medium transition
                           "
          >
            Change Password
          </Button>
        </div>
      </div>
    </ProfileCard>
  );
};

export default ManageProfile;
