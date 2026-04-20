import { useCallback, useEffect, useMemo, useState, type FC } from "react";
import Button from "../../components/ui/Button";
import { Filter, Loader2, Plus, Search } from "lucide-react";
import Card from "../../components/ui/Card";
import Table, { type Pagination } from "../../components/ui/Table";
import { useAdmin } from "../../hooks/useAdmin";
import type {
  Column,
  CreateModePayload,
  GetSeacrhParams,
  Message,
  ModalStatus,
  Mode,
  UpdatePayload,
} from "../../types";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../../../utils/ApiError";
import Modal from "../../components/ui/Modal";
import Input from "../../components/ui/Input";
import StatusModal from "../../components/ui/StatusModal";
import UniversalUpdateModal from "../../components/ui/UniversalUpdateModal";
import { useDebounce } from "../../hooks/useDebounce";
import FilterSelectUI from "../../components/ui/FilterSelectUI";

const AdminModesPage: FC = () => {
  const {
    getAllModes,
    modes,
    loading,
    createMode,
    deleteMode,
    updateMode,
    pagination,
  } = useAdmin();
  const navigate = useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<GetSeacrhParams>({
    page: 1,
    limit: 20,
    search: "",
    isActive: undefined,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modeCreate, setModeCreate] = useState<CreateModePayload>({
    modeId: "",
    title: "",
    description: "",
    isActive: true,
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [selectedMode, setSelectedMode] = useState<Mode | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 500);

  const columns: Column<Mode>[] = [
    {
      key: "modeId",
      label: "Mode Id",
    },
    { key: "title", label: "Title" },
    { key: "description", label: "Description" },
    {
      key: "isActive",
      label: "Status",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            row.isActive
              ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
              : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
          }`}
        >
          {row.isActive ? "Active" : "Inactive"}
        </span>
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
      type: "Modes",
    }),
    [pagination?.page, pagination?.limit, pagination?.total, onPageChange],
  );

  const onAddSubject = async () => {
    setIsModalOpen(true);
  };

  const onClose = () => {
    setSelectedMode(null);
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const onModalClose = () => {
    setModeCreate({
      modeId: "",
      title: "",
      description: "",
      isActive: true,
    });
    setIsModalOpen(false);
  };

  const onView = (row: Mode) => {
    navigate(`/admin/mode-details/${row._id}`, {
      state: {
        modeId: row._id,
        title: row.title,
        subtitle: row.modeId,
      },
    });
  };

  const onDelete = (row: Mode) => {
    setSelectedMode(row);
    setModalType({
      isOpen: true,
      type: "danger",
    });
  };

  const handleCreateMode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!modeCreate.modeId) {
      setMsg({
        type: "error",
        text: "Please enter modeId.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!modeCreate.title) {
      setMsg({
        type: "error",
        text: "Please enter title.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!modeCreate.description) {
      setMsg({
        type: "error",
        text: "Please enter description.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    setCreateLoading(true);
    try {
      const payload: CreateModePayload = {
        ...modeCreate,
        modeId: modeCreate.modeId.toLowerCase(),
      };

      await createMode(payload);
      await getAllModes({ loader: true });
      setMsg({
        type: "success",
        text: "Mode created successfully.",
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
            error.message ?? "Unable to create mode. Please try again later.",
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

  const handleDeleteMode = async () => {
    if (!selectedMode) {
      setMsg({
        type: "error",
        text: "Please select mode.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteMode(selectedMode._id);
      await getAllModes({ loader: true });
      setMsg({
        type: "success",
        text: "Mode deleted successfully.",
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
            error.message ?? "Unable to delete mode. Please try again later.",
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

  const handleUpdate = async (data: UpdatePayload) => {
    if (!selectedMode) {
      setMsg({
        type: "error",
        text: "Mode not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setUpdateLoading(true);
    try {
      await updateMode(selectedMode?._id, data);
      await getAllModes({ loader: true });
      setMsg({
        type: "success",
        text: "Mode updated successfully.",
      });
      setModalType({
        isOpen: true,
        type: "success",
      });
      setShowEdit(false);
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ?? "Unable to update Mode. Please try again later.",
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
      setUpdateLoading(false);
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
    getAllModes({ loader: true }, filters);
  }, [filters, getAllModes]);

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Modes
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage assessment modes
            </p>
          </div>
          <Button onClick={onAddSubject} icon={Plus}>
            Add Mode
          </Button>
        </div>

        <Card>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex-1 max-w-8xl">
              <Input
                icon={Search}
                placeholder="Search by exam id or title..."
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
                  value={filters.isActive || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      isActive: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={[
                    { value: "All", label: "Default" },
                    { value: "true", label: "Active Modes" },
                    { value: "false", label: "Inactive Modes" },
                  ]}
                  label="Modes Status"
                />
              </div>
            </div>
          )}
          <Table<Mode>
            columns={columns}
            data={modes}
            onEdit={(mode: Mode) => {
              setSelectedMode(mode);
              setShowEdit(true);
            }}
            onRowClick={onView}
            onView={onView}
            onDelete={onDelete}
            loading={loading}
            pagination={paginationItem}
          />
        </Card>
      </div>
      <Modal isOpen={isModalOpen} onClose={onModalClose} title="Add New Mode">
        <form className="space-y-4" onSubmit={handleCreateMode}>
          <Input
            label="Mode ID"
            placeholder="e.g., take_exam"
            onChange={(e) =>
              setModeCreate((prev) => ({
                ...prev,
                modeId: e.target.value,
              }))
            }
          />
          <Input
            label="Title"
            placeholder="e.g., Take Exam"
            onChange={(e) =>
              setModeCreate((prev) => ({
                ...prev,
                title: e.target.value,
              }))
            }
          />

          <Input
            label="Description"
            placeholder="Enter a short description (e.g., Take exam, Practice mode)"
            isTextArea
            rows={4}
            onChange={(e) =>
              setModeCreate((prev) => ({
                ...prev,
                description: e.target.value,
              }))
            }
          />

          <label
            className="inline-flex items-center gap-2 cursor-pointer select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              checked={modeCreate.isActive}
              onChange={(e) =>
                setModeCreate((prev) => ({
                  ...prev,
                  isActive: e.target.checked,
                }))
              }
              className="
                h-4 w-4 rounded border-gray-400 dark:border-gray-600
                accent-indigo-600 dark:accent-indigo-500
              "
            />

            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Active
            </span>
          </label>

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
              : `Delete ${selectedMode?.title}?`
        }
        message={
          modalType.type === "error" || modalType.type === "success"
            ? (msg?.text ?? "")
            : "Are you sure you want to delete this mode? This action cannot be undone."
        }
        confirmText={modalType.type === "danger" ? "Delete" : "OK"}
        cancelText={modalType.type === "danger" ? "Cancel" : ""}
        onConfirm={modalType.type === "danger" ? handleDeleteMode : onClose}
      />
      <UniversalUpdateModal
        key={selectedMode?._id || "examId" + showEdit}
        isOpen={showEdit}
        onClose={() => {
          setSelectedMode(null);
          setShowEdit(false);
        }}
        modalTitle="Edit Mode"
        nameLabel="Mode Name"
        descriptionLabel="Description"
        defaultTitle={selectedMode ? selectedMode.title : ""}
        defaultStatus={selectedMode ? selectedMode.isActive : false}
        defaultDescription={selectedMode ? selectedMode.description : ""}
        onSubmit={handleUpdate}
        loading={updateLoading}
      />
    </>
  );
};

export default AdminModesPage;
