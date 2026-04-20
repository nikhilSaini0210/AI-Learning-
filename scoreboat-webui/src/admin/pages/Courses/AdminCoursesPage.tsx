import { useCallback, useEffect, useMemo, useState, type FC } from "react";
import Card from "../../components/ui/Card";
import { Filter, Loader2, Plus, Search } from "lucide-react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Table, { type Pagination } from "../../components/ui/Table";
import { useAdmin } from "../../hooks/useAdmin";
import type {
  Column,
  Course,
  CreateCoursePayload,
  GetSeacrhParams,
  Message,
  ModalStatus,
  UpdatePayload,
} from "../../types";
import StatusModal from "../../components/ui/StatusModal";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../../../utils/ApiError";
import UniversalUpdateModal from "../../components/ui/UniversalUpdateModal";
import FilterSelectUI from "../../components/ui/FilterSelectUI";
import { useDebounce } from "../../hooks/useDebounce";

const AdminCoursesPage: FC = () => {
  const {
    getAllCourses,
    courses,
    loading,
    pagination,
    createCourse,
    deleteCourse,
    updateCourse,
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
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [courseCreate, setCourseCreate] = useState<CreateCoursePayload>({
    courseId: "",
    title: "",
    isActive: true,
  });
  const [showEdit, setShowEdit] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 500);

  const columns: Column<Course>[] = [
    { key: "courseId", label: "Course ID" },
    { key: "title", label: "Title" },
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
      type: "Courses"
    }),
    [pagination?.page, pagination?.limit, pagination?.total, onPageChange],
  );

  const onClose = () => {
    setSelectedCourse(null);
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const onModalClose = () => {
    setCourseCreate({
      courseId: "",
      isActive: true,
      title: "",
    });
    setIsModalOpen(false);
  };

  const onDelete = (row: Course) => {
    setSelectedCourse(row);
    setModalType({
      isOpen: true,
      type: "danger",
    });
  };

  const handleDeleteCourse = async () => {
    if (!selectedCourse) {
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
    setDeleteLoading(true);
    try {
      await deleteCourse(selectedCourse._id);
      await getAllCourses({ loader: true });
      setMsg({
        type: "success",
        text: "Course deleted successfully.",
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
            error.message ?? "Unable to delete course. Please try again later.",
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

  const onView = (row: Course) => {
    navigate(`/admin/course-details/${row._id}`, {
      state: {
        courseId: row._id,
        title: row.title,
        subtitle: row.courseId,
      },
    });
  };

  const handleCreateCourse = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!courseCreate.courseId) {
      setMsg({
        type: "error",
        text: "Please enter courseId.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }

    if (!courseCreate.title) {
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
      const payload: CreateCoursePayload = {
        ...courseCreate,
        courseId: courseCreate.courseId.toLowerCase(),
      };

      await createCourse(payload);
      await getAllCourses({ loader: true });
      setMsg({
        type: "success",
        text: "Course created successfully.",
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

  const handleUpdate = async (data: UpdatePayload) => {
    if (!selectedCourse) {
      setMsg({
        type: "error",
        text: "Course not found.",
      });
      setModalType({
        isOpen: true,
        type: "error",
      });
      return;
    }
    setUpdateLoading(true);
    try {
      await updateCourse(selectedCourse?._id, data);
      await getAllCourses({ loader: true });
      setMsg({
        type: "success",
        text: "Course updated successfully.",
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
            error.message ?? "Unable to update course. Please try again later.",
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
    getAllCourses({ loader: true }, filters);
  }, [filters, getAllCourses]);

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Courses
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage all courses in your system
            </p>
          </div>
          <Button icon={Plus} onClick={() => setIsModalOpen(true)}>
            Add Course
          </Button>
        </div>

        <Card>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex-1 max-w-8xl">
              <Input
                icon={Search}
                placeholder="Search by course id or title..."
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
                    { value: "true", label: "Active Courses" },
                    { value: "false", label: "Inactive Courses" },
                  ]}
                  label="Courses Status"
                />
              </div>
            </div>
          )}

          <Table<Course>
            columns={columns}
            data={courses}
            onEdit={(course: Course) => {
              setSelectedCourse(course);
              setShowEdit(true);
            }}
            onDelete={onDelete}
            onRowClick={onView}
            onView={onView}
            loading={loading}
            pagination={paginationItem}
          />
        </Card>
      </div>
      <Modal isOpen={isModalOpen} onClose={onModalClose} title="Add New Course">
        <form className="space-y-4" onSubmit={handleCreateCourse}>
          <Input
            label="Course ID"
            placeholder="e.g., student"
            onChange={(e) =>
              setCourseCreate((prev) => ({
                ...prev,
                courseId: e.target.value,
              }))
            }
          />
          <Input
            label="Title"
            placeholder="e.g., I am student"
            onChange={(e) =>
              setCourseCreate((prev) => ({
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
              checked={courseCreate.isActive}
              onChange={(e) =>
                setCourseCreate((prev) => ({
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
              : `Delete ${selectedCourse?.courseId}?`
        }
        message={
          modalType.type === "error" || modalType.type === "success"
            ? (msg?.text ?? "")
            : "Are you sure you want to delete this course? This action cannot be undone."
        }
        confirmText={modalType.type === "danger" ? "Delete" : "OK"}
        cancelText={modalType.type === "danger" ? "Cancel" : ""}
        onConfirm={modalType.type === "danger" ? handleDeleteCourse : onClose}
      />
      <UniversalUpdateModal
        key={"courseId" + showEdit}
        isOpen={showEdit}
        onClose={() => {
          setSelectedCourse(null);
          setShowEdit(false);
        }}
        modalTitle="Edit Course"
        nameLabel="Course Name"
        defaultTitle={selectedCourse ? selectedCourse.title : ""}
        defaultStatus={selectedCourse ? selectedCourse.isActive : false}
        onSubmit={handleUpdate}
        loading={updateLoading}
      />
    </>
  );
};

export default AdminCoursesPage;
