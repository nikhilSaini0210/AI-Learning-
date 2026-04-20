import { Filter, Loader2, Plus, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FC } from "react";
import Button from "../../components/ui/Button";
import Table, { type Pagination } from "../../components/ui/Table";
import Card from "../../components/ui/Card";
import { useAdmin } from "../../hooks/useAdmin";
import type {
  Column,
  CreateSubjectPayload,
  GetSeacrhParams,
  Message,
  ModalStatus,
  Subject,
  UpdatePayload,
} from "../../types";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../../../utils/ApiError";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";
import FilterSelect from "../../components/ui/FilterSelect";
import Input from "../../components/ui/Input";
import StatusModal from "../../components/ui/StatusModal";
import UniversalUpdateModal from "../../components/ui/UniversalUpdateModal";
import { useDebounce } from "../../hooks/useDebounce";
import FilterSelectUI from "../../components/ui/FilterSelectUI";

const AdminSubjectsPage: FC = () => {
  const {
    getAllSubjects,
    subjects,
    loading,
    getExamFilters,
    examFilters,
    courseFilters,
    deleteSubject,
    createSubject,
    filterLoading,
    pagination,
    updateSubject,
  } = useAdmin();
  const navigate = useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<GetSeacrhParams>({
    page: 1,
    limit: 20,
    search: "",
    isActive: undefined,
    courseId: "",
    examId: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [subjectCreate, setSubjectCreate] = useState<CreateSubjectPayload>({
    subjectId: "",
    examId: "",
    title: "",
    courseId: "",
    isActive: true,
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 500);

  const columns: Column<Subject>[] = [
    { key: "subjectId", label: "Subject ID" },
    { key: "title", label: "Title" },
    { key: "examId", label: "Exam ID" },
    { key: "courseId", label: "Course ID" },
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
      type: "Subjects",
    }),
    [pagination?.page, pagination?.limit, pagination?.total, onPageChange],
  );

  const onAddSubject = async () => {
    setIsModalOpen(true);
    await getExamFilters();
  };

  const onClose = () => {
    setSelectedSubject(null);
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const onModalClose = () => {
    setSubjectCreate({
      subjectId: "",
      examId: "",
      title: "",
      courseId: "",
      isActive: true,
    });
    setIsModalOpen(false);
  };

  const onView = (row: Subject) => {
    navigate(`/admin/subject-details/${row._id}`, {
      state: {
        subjectId: row._id,
        title: row.title,
        subtitle: row.subjectId,
      },
    });
  };

  const onDelete = (row: Subject) => {
    setSelectedSubject(row);
    setModalType({
      isOpen: true,
      type: "danger",
    });
  };

  const filteredExamOptions = useMemo(
    () =>
      examFilters.filter((exam) => exam.identifier === subjectCreate.courseId),
    [examFilters, subjectCreate.courseId],
  );

  const handleCreateSubject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!subjectCreate.courseId) {
      setMsg({
        type: "error",
        text: "Please select course.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!subjectCreate.examId) {
      setMsg({
        type: "error",
        text: "Please select exam.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!subjectCreate.subjectId) {
      setMsg({
        type: "error",
        text: "Please enter subjectId.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!subjectCreate.title) {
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

    setCreateLoading(true);
    try {
      const payload: CreateSubjectPayload = {
        ...subjectCreate,
        subjectId: [
          subjectCreate.courseId,
          subjectCreate.examId,
          subjectCreate.subjectId,
        ]
          .map((v) => v.trim().toLowerCase().replace(/\s+/g, "-"))
          .filter(Boolean)
          .join("_"),
      };

      await createSubject(payload);
      await getAllSubjects({ loader: true });
      setMsg({
        type: "success",
        text: "Subject created successfully.",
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
            error.message ??
            "Unable to create subject. Please try again later.",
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

  const handleDeleteSubject = async () => {
    if (!selectedSubject) {
      setMsg({
        type: "error",
        text: "Please select Subject.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteSubject(selectedSubject._id);
      await getAllSubjects({ loader: true });
      setMsg({
        type: "success",
        text: "Subject deleted successfully.",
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
            "Unable to delete subject. Please try again later.",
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
    if (!selectedSubject) {
      setMsg({
        type: "error",
        text: "Subject not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setUpdateLoading(true);
    try {
      await updateSubject(selectedSubject?._id, data);
      await getAllSubjects({ loader: true });
      setMsg({
        type: "success",
        text: "Subject updated successfully.",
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
            error.message ??
            "Unable to update subject. Please try again later.",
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
    getAllSubjects({ loader: true }, filters);
  }, [filters, getAllSubjects]);

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Subjects
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage all subjects in your system
            </p>
          </div>
          <Button onClick={onAddSubject} icon={Plus}>
            Add Subject
          </Button>
        </div>

        <Card>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex-1 max-w-8xl">
              <Input
                icon={Search}
                placeholder="Search by subject id or title..."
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
                    { value: "true", label: "Active Subjects" },
                    { value: "false", label: "Inactive Subjects" },
                  ]}
                  label="Subjects Status"
                />
                <FilterSelectUI
                  value={filters.courseId || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      courseId: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={[
                    { value: "All", label: "Default" },
                    { value: "student", label: "I am Student" },
                    { value: "c", label: "In Course" },
                  ]}
                  label="Courses"
                />
              </div>
            </div>
          )}
          <Table<Subject>
            columns={columns}
            data={subjects}
            onRowClick={onView}
            onView={onView}
            onEdit={(subject: Subject) => {
              setSelectedSubject(subject);
              setShowEdit(true);
            }}
            onDelete={onDelete}
            loading={loading}
            pagination={paginationItem}
          />
        </Card>
      </div>
      <Modal
        isOpen={isModalOpen}
        onClose={onModalClose}
        title="Add New Subject"
      >
        {filterLoading ? (
          <Loader size="md" text="Please wait..." />
        ) : (
          <form className="space-y-4" onSubmit={handleCreateSubject}>
            <FilterSelect
              label="Course"
              value={subjectCreate.courseId}
              onChange={(value) =>
                setSubjectCreate((prev) => ({
                  ...prev,
                  courseId: value,
                  examId: "",
                }))
              }
              options={courseFilters}
              disabled={createLoading}
            />

            <FilterSelect
              label="Exam"
              value={subjectCreate.examId ?? ""}
              onChange={(value) =>
                setSubjectCreate((prev) => ({
                  ...prev,
                  examId: value,
                }))
              }
              options={filteredExamOptions}
              disabled={createLoading || !subjectCreate.courseId}
            />

            <Input
              label="Subject ID"
              placeholder="e.g., phy"
              onChange={(e) =>
                setSubjectCreate((prev) => ({
                  ...prev,
                  subjectId: e.target.value,
                }))
              }
            />
            <Input
              label="Title"
              placeholder="e.g., Physics"
              onChange={(e) =>
                setSubjectCreate((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
            />

            <label
              className="inline-flex items-center gap-2 cursor-pointer select-none"
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="checkbox"
                checked={subjectCreate.isActive}
                onChange={(e) =>
                  setSubjectCreate((prev) => ({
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
        )}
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
              : `Delete ${selectedSubject?.title}?`
        }
        message={
          modalType.type === "error" || modalType.type === "success"
            ? (msg?.text ?? "")
            : "Are you sure you want to delete this subject? This action cannot be undone."
        }
        confirmText={modalType.type === "danger" ? "Delete" : "OK"}
        cancelText={modalType.type === "danger" ? "Cancel" : ""}
        onConfirm={modalType.type === "danger" ? handleDeleteSubject : onClose}
      />
      <UniversalUpdateModal
        key={selectedSubject?._id || "subject" + showEdit}
        isOpen={showEdit}
        onClose={() => {
          setSelectedSubject(null);
          setShowEdit(false);
        }}
        modalTitle="Edit Subject"
        nameLabel="Subject Name"
        defaultTitle={selectedSubject ? selectedSubject.title : ""}
        defaultStatus={selectedSubject ? selectedSubject.isActive : false}
        onSubmit={handleUpdate}
        loading={updateLoading}
      />
    </>
  );
};

export default AdminSubjectsPage;
