import {
  Ban,
  Check,
  Clock,
  Landmark,
  Mail,
  Smartphone,
  TicketCheck,
  TriangleAlert,
  User,
  User as UserIcon,
} from "lucide-react";
import Badge from "../../components/ui/Badge";
import { useEffect, useState, type FC } from "react";
import { useAdmin } from "../../hooks/useAdmin";
import { useLocation, useNavigate } from "react-router-dom";
import Loader from "../../components/ui/Loader";
import BackButton from "../../components/ui/BackButton";
import { getGradient, ROLE_STYLES } from "../../utils/sbs";
import type {
  CreateSubscriptionDTO,
  CreateSubscriptionPayload,
  Message,
  ModalStatus,
} from "../../types";
import { ApiError } from "../../../utils/ApiError";
import StatusModal from "../../components/ui/StatusModal";
import AccountInformation from "../../components/user/AccountInformation";
import SubscriptionDetails from "../../components/user/SubscriptionDetails";
import PaymentDetails from "../../components/user/PaymentDetails";
import ActivityTimeline from "../../components/user/ActivityTimeline";
import EmptyState from "../../components/ui/EmptyState";
import UniversalActionButton from "../../components/ui/UniversalActionButton";
import CreateSubscriptionModal from "../../components/user/CreateSubscriptionModal";
import EditUser from "../../components/user/EditUser";
import ChangeSubscriptionModal from "../../components/user/ChangeSubscriptionModal";
import UserBlockModal from "../../components/user/UserBlockModal";

const UserDetailView: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userId, name, email } =
    (location.state as { userId: string; name: string; email: string }) || {};
  const {
    user,
    getUserById,
    loading,
    deleteUser,
    deactivateSubscription,
    reactivateSubscription,
    createSubscription,
    blockUserTemporarily,
    unblockUserTemporarily,
    blockUserPermanently,
    unblockUserPermanently,
  } = useAdmin();
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [toggleLoadiing, setToggleLoading] = useState(false);
  const [createLoadiing, setCreateLoading] = useState(false);
  const [subModal, setSubMoadl] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [isChangePlan, setIsChangePlan] = useState(false);
  const [permanentBlockedLoading, setPermanentBlockedLoading] = useState(false);
  const [temporaryBlockedLoading, setTemporaryBlockedLoading] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [blockTYpe, setBlockType] = useState<"temporary" | "permanent">(
    "temporary",
  );

  const onClose = () => {
    if (msg?.isNavigate) {
      navigate("/admin/users", { replace: true });
    }
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const onDelete = () => {
    setModalType({
      isOpen: true,
      type: "danger",
    });
  };

  const handleDeleteUser = async () => {
    if (!userId) {
      setMsg({
        type: "error",
        text: "User not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteUser(userId);
      setMsg({
        type: "success",
        text: "User deleted successfully.",
        isNavigate: true,
      });
      setModalType({
        isOpen: true,
        type: "success",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Unable to delete user. Please try again later.",
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalType({
        isOpen: true,
        type: "error",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    setToggleLoading(true);
    try {
      if (isActive) {
        await deactivateSubscription(id);
      } else {
        await reactivateSubscription(id);
      }
      await getUserById(userId);
      setMsg({
        type: "success",
        text: `Subscription ${isActive ? "deactivated" : "activated"} successfully.`,
      });
      setModalType({
        isOpen: true,
        type: "success",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ??
            `Unable to ${isActive ? "deactivate" : "activate"} Subscription. Please try again later.`,
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalType({
        isOpen: true,
        type: "error",
      });
    } finally {
      setToggleLoading(false);
    }
  };

  const onCreateSubscription = async (data: CreateSubscriptionDTO) => {
    if (!data.planType) {
      setMsg({
        type: "error",
        text: "Select plan first.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
    }
    setCreateLoading(true);
    try {
      const payload: CreateSubscriptionPayload = {
        userId: userId,
        ...data,
      };
      await createSubscription(payload);
      await getUserById(userId);
      setMsg({
        type: "success",
        text: `Subscription created successfully.`,
      });
      setModalType({
        isOpen: true,
        type: "success",
      });
      setSubMoadl(false);
      setIsChangePlan(false);
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ??
            `Unable to create Subscription. Please try again later.`,
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalType({
        isOpen: true,
        type: "error",
      });
      setSubMoadl(false);
    } finally {
      setCreateLoading(false);
    }
  };

  const onPermanentBlock = async ({ reason }: { reason?: string }) => {
    if (!userId) {
      setMsg({
        type: "error",
        text: "User not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setPermanentBlockedLoading(true);
    try {
      const response = await blockUserPermanently(userId, reason);
      if (response.success) {
        await getUserById(userId);
        setMsg({
          type: "success",
          text: response?.message ?? "User permanently blocked successfully.",
        });
        setModalType({
          isOpen: true,
          type: "success",
        });
      }
      setIsBlockModalOpen(false);
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? `Unable to block user. Please try again later.`,
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalType({
        isOpen: true,
        type: "error",
      });
      setIsBlockModalOpen(false);
    } finally {
      setPermanentBlockedLoading(false);
    }
  };

  const onPermanentUnBlock = async () => {
    if (!userId) {
      setMsg({
        type: "error",
        text: "User not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setPermanentBlockedLoading(true);
    try {
      const response = await unblockUserPermanently(userId);
      if (response.success) {
        await getUserById(userId);
        setMsg({
          type: "success",
          text: response?.message ?? "User permanently unblocked successfully.",
        });
        setModalType({
          isOpen: true,
          type: "success",
        });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? `Unable to unblock user. Please try again later.`,
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalType({
        isOpen: true,
        type: "error",
      });
    } finally {
      setPermanentBlockedLoading(false);
    }
  };

  const onTemporaryBlock = async ({
    days,
    reason,
  }: {
    days?: number;
    reason?: string;
  }) => {
    if (!userId) {
      setMsg({
        type: "error",
        text: "User not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!days) {
      setMsg({
        type: "error",
        text: "Please select duration for temporary block.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    setTemporaryBlockedLoading(true);
    try {
      const response = await blockUserTemporarily(userId, days, reason);
      if (response.success) {
        await getUserById(userId);
        setIsBlockModalOpen(false);
        setMsg({
          type: "success",
          text: response?.message ?? "User temporarily blocked successfully.",
        });
        setModalType({
          isOpen: true,
          type: "success",
        });
        setIsBlockModalOpen(false);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? `Unable to block user. Please try again later.`,
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setIsBlockModalOpen(false);
      setModalType({
        isOpen: true,
        type: "error",
      });
    } finally {
      setTemporaryBlockedLoading(false);
    }
  };

  const onTemporaryUnblock = async () => {
    if (!userId) {
      setMsg({
        type: "error",
        text: "User not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setTemporaryBlockedLoading(true);
    try {
      const response = await unblockUserTemporarily(userId);
      if (response.success) {
        await getUserById(userId);
        setIsBlockModalOpen(false);
        setMsg({
          type: "success",
          text: response?.message ?? "User temporarily unblocked successfully.",
        });
        setModalType({
          isOpen: true,
          type: "success",
        });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? `Unable to unblock user. Please try again later.`,
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalType({
        isOpen: true,
        type: "error",
      });
    } finally {
      setTemporaryBlockedLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      getUserById(userId);
    }
  }, [getUserById, userId]);

  return (
    <>
      <div className="max-w-8xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
          <div
            className={`bg-linear-to-r ${getGradient(
              "blue",
            )} px-6 py-6 text-white`}
          >
            <div className="flex items-center justify-between mb-4">
              <BackButton title="Back" />
              <UniversalActionButton
                editTitle="Edit User"
                onEdit={() => {
                  setShowEdit(true);
                }}
                deleteTitle="Delete User"
                onDelete={onDelete}
              />
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <UserIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {user?.username || name || "Admin"}
                </h2>

                <div className="flex items-center gap-4 text-blue-100 text-sm mt-1 flex-wrap">
                  {(user?.email || email) && (
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-4 h-4 opacity-80" />
                      <span>{user?.email || email}</span>
                    </div>
                  )}

                  {user?.mobile && (
                    <div className="flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4 opacity-80" />
                      <span>
                        {user.mobileCountryCode ?? "+91"} {user.mobile}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {user && (
              <div className="flex gap-2 flex-wrap">
                {user.roles.map((role, idx) => {
                  const roleConfig = ROLE_STYLES[role.toLowerCase()] || {
                    label: role,
                    variant: "default",
                    icon: User,
                  };

                  return (
                    <Badge
                      key={idx}
                      variant={roleConfig.variant}
                      size="sm"
                      className="px-3 py-1.5"
                    >
                      <span className="flex items-center gap-1">
                        <roleConfig.icon className="w-3 h-3 mr-1" />
                        <span>{roleConfig.label}</span>
                      </span>
                    </Badge>
                  );
                })}

                {user.isVerified ? (
                  <Badge variant="success" size="sm" className="px-3 py-1.5">
                    <Check className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                ) : (
                  <Badge variant="warning" size="sm" className="px-3 py-1.5">
                    <TriangleAlert className="w-3 h-3 mr-1" />
                    Pending
                  </Badge>
                )}

                {user.isBlocked && (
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
                )}
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
              <Loader size="md" text="Loading user details..." />
            </div>
          ) : (
            <>
              {user && (
                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AccountInformation
                      user={user}
                      permanentBlockedLoading={permanentBlockedLoading}
                      onPermanentBlock={() => {
                        setIsBlockModalOpen(true);
                        setBlockType("permanent");
                      }}
                      onTemporaryBlock={() => {
                        setIsBlockModalOpen(true);
                        setBlockType("temporary");
                      }}
                      onPermanentUnblock={onPermanentUnBlock}
                      onTemporaryUnblock={onTemporaryUnblock}
                      temporaryBlockedLoading={temporaryBlockedLoading}
                    />

                    {user.subscription ? (
                      <SubscriptionDetails
                        subscription={user.subscription}
                        onToggleStatus={handleToggle}
                        loading={toggleLoadiing}
                        onchangePlan={() => setIsChangePlan(true)}
                      />
                    ) : (
                      <EmptyState
                        icon={TicketCheck}
                        iconColor="text-purple-600 dark:text-purple-400"
                        title="No Active Subscription"
                        description="This user has not purchased any subscription plan yet."
                        buttonText="Assign Subscription"
                        onButtonClick={() => setSubMoadl(true)}
                        variant="primary"
                      />
                    )}

                    {user.subscription && user.subscription.payment ? (
                      <PaymentDetails payment={user.subscription.payment} />
                    ) : (
                      <EmptyState
                        icon={Landmark}
                        iconColor="text-green-600 dark:text-green-400"
                        title="No Payment Record Found"
                        description="This subscription was created without a successful
                      payment."
                      />
                    )}

                    <ActivityTimeline user={user} />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <StatusModal
        isOpen={modalType.isOpen}
        onClose={onClose}
        type={modalType.type}
        loading={deleteLoading}
        title={
          modalType.type === "error"
            ? "Oops!"
            : modalType.type === "success"
              ? "Success!"
              : `Delete ${user?.username}?`
        }
        message={
          modalType.type === "error" || modalType.type === "success"
            ? (msg?.text ?? "")
            : "Are you sure you want to delete this user? This action cannot be undone."
        }
        confirmText={modalType.type === "danger" ? "Delete" : "OK"}
        cancelText={modalType.type === "danger" ? "Cancel" : ""}
        onConfirm={modalType.type === "danger" ? handleDeleteUser : onClose}
      />
      <CreateSubscriptionModal
        isOpen={subModal}
        onClose={() => setSubMoadl(false)}
        loading={createLoadiing}
        onSubmit={onCreateSubscription}
      />
      <EditUser
        user={user}
        isModalOpen={showEdit}
        onClose={() => setShowEdit(false)}
      />
      <ChangeSubscriptionModal
        isOpen={isChangePlan}
        onClose={() => {
          setIsChangePlan(false);
        }}
        onSubmit={onCreateSubscription}
        loading={createLoadiing}
        userPlanType={user?.subscription?.planType ?? ""}
      />
      <UserBlockModal
        open={isBlockModalOpen}
        loading={temporaryBlockedLoading || permanentBlockedLoading}
        onClose={() => setIsBlockModalOpen(false)}
        mode={blockTYpe}
        onConfirm={
          blockTYpe === "temporary" ? onTemporaryBlock : onPermanentBlock
        }
      />
    </>
  );
};

export default UserDetailView;
