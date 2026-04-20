import { useCallback, useEffect, useMemo, useState, type FC } from "react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Table, { type Pagination } from "../../components/ui/Table";
import { Filter, Loader2, Plus, Search } from "lucide-react";
import { useAdmin } from "../../hooks/useAdmin";
import type {
  Column,
  CreateUserPayload,
  GetSeacrhParams,
  Message,
  ModalStatus,
  User,
} from "../../types";
import { formatDate } from "../../utils/formatted";
import { ApiError } from "../../../utils/ApiError";
import StatusModal from "../../components/ui/StatusModal";
import { useNavigate } from "react-router-dom";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import { useDebounce } from "../../hooks/useDebounce";
import FilterSelectUI from "../../components/ui/FilterSelectUI";
import UserStatusModal from "../../components/user/UserStatusModal";
import EditUser from "../../components/user/EditUser";
import UserBlockModal from "../../components/user/UserBlockModal";

const AdminUserPage: FC = () => {
  const {
    getAllUsers,
    users,
    deleteUser,
    loading,
    pagination,
    createUser,

    blockUserPermanently,
    blockUserTemporarily,
    unblockUserPermanently,
    unblockUserTemporarily,
  } = useAdmin();
  const { campaigns, getAllCampaigns } = useAdmin() as any;
  const navigate = useNavigate();
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<GetSeacrhParams>({
    page: 1,
    limit: 20,
    search: "",
    exam: "",
    course: "",
    verified: "",
    promotional: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userCreate, setUserCreate] = useState<CreateUserPayload>({
    username: "",
    email: "",
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [isUserEditModalOpen, setIsUserEditModalOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [blockTYpe, setBlockType] = useState<"temporary" | "permanent">(
    "temporary",
  );
  const [temporaryBlockedLoading, setTemporaryBlockedLoading] = useState(false);
  const [permanentBlockedLoading, setPermanentBlockedLoading] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 500);

  const columns: Column<User>[] = [
    { key: "username", label: "Name" },
    {
      key: "email",
      label: "Email / Mobile",
      render: (row) => (
        <div className="flex flex-col text-sm max-w-50">
          {row.email ? (
            <span
              title={row.email}
              className="truncate font-medium text-blue-600 dark:text-blue-400"
            >
              {row.email}
            </span>
          ) : (
            <span>N/A</span>
          )}

          {row.mobile && (
            <span className="text-gray-500 dark:text-gray-400">
              {row.mobile}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "lastLogin",
      label: "Last Login",
      render: (row) => (
        <span>{row.lastLogin ? formatDate(row.lastLogin) : "N/A"}</span>
      ),
    },
    {
      key: "course",
      label: "Course",
      render: (row) => (
        <span>{row.course?.courseId ? row.course.title : "N/A"}</span>
      ),
    },
    {
      key: "exam",
      label: "Exam",
      render: (row) => <span>{row.exam?.examId ? row.exam.title : "N/A"}</span>,
    },
    {
      key: "planType",
      label: "Plan",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium
            ${
              row.planType === "PRO"
                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                : row.planType === "TRY"
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                  : "bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-300"
            }
          `}
        >
          {row.planType}
        </span>
      ),
    },
    {
      key: "isVerified",
      label: "Verified",
      render: (row) => {
        const verified = row.isVerified || row.isMobileVerified;
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              verified
                ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400"
            }`}
          >
            {verified ? "Verified" : "Pending"}
          </span>
        );
      },
    },
    {
      key: "isBlocked",
      label: "Blocked",
      render: (row) => (
        <>
          {row.isBlocked ? (
            <span
              className={`px-3 py-1 rounded-full text-xs ${row.isPermanentlyBlocked ? "text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/30" : "text-yellow-700 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30"} font-medium`}
            >
              {row.isPermanentlyBlocked
                ? "Permanently"
                : row.isTemporarilyBlocked
                  ? "Temporarily"
                  : "Blocked"}
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-xs text-green-700 dark:text-green-400 font-medium">
              Active
            </span>
          )}
        </>
      ),
    },
  ];

  const onPageChange = useCallback((page: number) => {
    setFilters((prev) => ({
      ...prev,
      page,
    }));
  }, []);

  const paginationItem: Pagination = useMemo(
    () => ({
      page: pagination?.page ?? 1,
      pageSize: pagination?.limit ?? 20,
      total: pagination?.total ?? 0,
      onChange: onPageChange,
      type: "Users",
    }),
    [pagination?.page, pagination?.limit, pagination?.total, onPageChange],
  );

  const onDelete = (row: User) => {
    setSelectedUser(row);
    setModalType({
      isOpen: true,
      type: "danger",
    });
  };

  const onClose = () => {
    setSelectedUser(null);
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const onModalClose = () => {
    setUserCreate({
      username: "",
      email: "",
    });
    setIsModalOpen(false);
  };

  const onView = (row: User) => {
    navigate(`/admin/user-details/${row._id}`, {
      state: {
        userId: row._id,
        name: row.username,
        email: row.email,
      },
    });
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) {
      setMsg({
        type: "error",
        text: "Please select user.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteUser(selectedUser._id);
      await getAllUsers({ loader: true });
      setMsg({
        type: "success",
        text: "User deleted successfully.",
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

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userCreate.username) {
      setMsg({
        type: "error",
        text: "Please enter username.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!userCreate.email) {
      setMsg({
        type: "error",
        text: "Please enter email.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    setCreateLoading(true);
    try {
      await createUser(userCreate);
      await getAllUsers({ loader: true });
      setMsg({
        type: "success",
        text: "User created successfully.",
      });
      setModalType({
        isOpen: true,
        type: "success",
      });
      onModalClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Unable to create course. Please try again later.",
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
      setCreateLoading(false);
    }
  };

  const onPermanentBlock = async ({ reason }: { reason?: string }) => {
    if (!selectedUser) {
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
      const response = await blockUserPermanently(selectedUser._id, reason);
      if (response.success) {
        await getAllUsers({ loader: true }, filters);
        setMsg({
          type: "success",
          text: response?.message ?? "User permanently blocked successfully.",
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
    } finally {
      setSelectedUser(null);
      setIsBlockModalOpen(false);
      setIsUserEditModalOpen(false);
      setShowEdit(false);
      setPermanentBlockedLoading(false);
    }
  };

  const onPermanentUnBlock = async () => {
    if (!selectedUser) {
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
      const response = await unblockUserPermanently(selectedUser._id);
      if (response.success) {
        await getAllUsers({ loader: true }, filters);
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
      setSelectedUser(null);
      setIsBlockModalOpen(false);
      setIsUserEditModalOpen(false);
      setShowEdit(false);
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
    if (!selectedUser) {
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
      const response = await blockUserTemporarily(
        selectedUser._id,
        days,
        reason,
      );
      if (response.success) {
        await getAllUsers({ loader: true }, filters);
        setMsg({
          type: "success",
          text: response?.message ?? "User temporarily blocked successfully.",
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
    } finally {
      setSelectedUser(null);
      setIsBlockModalOpen(false);
      setIsUserEditModalOpen(false);
      setShowEdit(false);
      setTemporaryBlockedLoading(false);
    }
  };

  const onTemporaryUnblock = async () => {
    if (!selectedUser) {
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
      const response = await unblockUserTemporarily(selectedUser._id);
      if (response.success) {
        await getAllUsers({ loader: true }, filters);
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
      setSelectedUser(null);
      setIsBlockModalOpen(false);
      setIsUserEditModalOpen(false);
      setShowEdit(false);
    }
  };

  useEffect(() => {
    setFilters((prev) => {
      if (prev.search === debouncedSearch) return prev;

      return {
        ...prev,
        search: debouncedSearch,
        page: 1,
      };
    });
  }, [debouncedSearch]);

  useEffect(() => {
    if (getAllCampaigns) getAllCampaigns();
  }, [getAllCampaigns]);

  useEffect(() => {
    getAllUsers({ loader: true }, filters);
  }, [filters, getAllUsers]);

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Users
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage all users in your system
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)} icon={Plus}>
            Add User
          </Button>
        </div>

        <Card>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex-1 max-w-8xl">
              <Input
                icon={Search}
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClear={() => setSearchTerm("")}
              />
            </div>
            <button
              onClick={() => setShowFilters((prev) => !prev)}
              className={`p-3 rounded-xl border ${showFilters ? "border-blue-700 dark:border-blue-800 bg-blue-600 dark:bg-blue-700 hover:bg-blue-300 dark:hover:bg-blue-400" : "border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"} transition`}
              title="Filters"
            >
              <Filter
                className={`w-5 h-5 ${showFilters ? "text-white" : "text-gray-600 dark:text-gray-300"}`}
              />
            </button>
          </div>
          {showFilters && (
            <div className="bg-white mb-6 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <FilterSelectUI
                  value={filters.exam || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      exam: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={[
                    { value: "All", label: "Default" },
                    { value: "JEE", label: "JEE" },
                    { value: "SSC", label: "SSC" },
                  ]}
                  label="Exam"
                />
                <FilterSelectUI
                  value={filters.course || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      course: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={[
                    { value: "All", label: "Default" },
                    { value: "student", label: "Student" },
                    { value: "xyz", label: "XYZ" },
                  ]}
                  label="Course"
                />
                <div>
                  <FilterSelectUI
                    label="Campaign"
                    value={filters.campaignId || "All"}
                    onChange={(value: string) =>
                      setFilters((prev) => ({
                        ...prev,
                        campaignId: value === "All" ? "" : value,
                        page: 1,
                      }))
                    }
                    options={[{ value: "All", label: "All" }].concat(
                      (campaigns || []).map((c: any) => ({
                        value: c.campaignId,
                        label: `${c.title} (${c.campaignId})`,
                      })),
                    )}
                  />
                </div>
                <FilterSelectUI
                  value={filters.verified || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      verified: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={[
                    { value: "All", label: "Default" },
                    { value: "verified", label: "Verified Users" },
                    { value: "pending", label: "Pending Verification" },
                  ]}
                  label="Verification Status"
                />
                <FilterSelectUI
                  value={filters.promotional || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      promotional: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={[
                    { value: "All", label: "Default" },
                    { value: "promotional", label: "Promotional Users" },
                    { value: "non-promotional", label: "Non-Promotional" },
                  ]}
                  label="Promotional"
                />
              </div>
            </div>
          )}

          <Table<User>
            columns={columns}
            data={users}
            onEdit={(u) => {
              setSelectedUser(u);
              setShowEdit(true);
            }}
            onDelete={onDelete}
            onView={onView}
            loading={loading}
            onRowClick={onView}
            pagination={paginationItem}
          />
        </Card>
      </div>
      <Modal isOpen={isModalOpen} onClose={onModalClose} title="Add New User">
        <form className="space-y-4" onSubmit={handleCreateUser}>
          <Input
            label="Name"
            placeholder="e.g., Xyz"
            onChange={(e) =>
              setUserCreate((prev) => ({
                ...prev,
                username: e.target.value,
              }))
            }
          />
          <Input
            label="Email"
            placeholder="e.g., xyz@exmale.com"
            onChange={(e) =>
              setUserCreate((prev) => ({
                ...prev,
                email: e.target.value,
              }))
            }
          />

          <div className="flex gap-3 pt-4">
            <Button
              disabled={createLoading}
              variant="primary"
              className="flex-1"
            >
              {createLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin w-5 h-5" />
                  Processing...
                </span>
              ) : (
                "Create"
              )}
            </Button>
            <Button
              disabled={createLoading}
              variant="secondary"
              onClick={onModalClose}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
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
              : `Delete ${selectedUser?.username}?`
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
      <UserStatusModal
        isOpen={showEdit}
        onClose={() => {
          setSelectedUser(null);
          setShowEdit(false);
        }}
        onEdit={() => {
          setShowEdit(false);
          setIsUserEditModalOpen(true);
        }}
        onTemporaryBlock={() => {
          setShowEdit(false);
          setIsBlockModalOpen(true);
          setBlockType("temporary");
        }}
        onPermanentBlock={() => {
          setShowEdit(false);
          setIsBlockModalOpen(true);
          setBlockType("permanent");
        }}
        isPermanentlyBlocked={selectedUser?.isPermanentlyBlocked || false}
        isTemporarilyBlocked={selectedUser?.isTemporarilyBlocked || false}
        temporaryBlockedLoading={temporaryBlockedLoading}
        permanentBlockedLoading={permanentBlockedLoading}
        onPermanentUnblock={onPermanentUnBlock}
        onTemporaryUnblock={onTemporaryUnblock}
      />
      <EditUser
        user={selectedUser}
        isModalOpen={isUserEditModalOpen}
        onClose={() => {
          setSelectedUser(null);
          setIsUserEditModalOpen(false);
        }}
        mode="all"
      />
      <UserBlockModal
        open={isBlockModalOpen}
        loading={temporaryBlockedLoading || permanentBlockedLoading}
        onClose={() => {
          setSelectedUser(null);
          setIsBlockModalOpen(false);
        }}
        mode={blockTYpe}
        onConfirm={
          blockTYpe === "temporary" ? onTemporaryBlock : onPermanentBlock
        }
      />
    </>
  );
};

export default AdminUserPage;
