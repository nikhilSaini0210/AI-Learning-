import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { formatDateUTC } from "../../utils/formatted";
import { BringToFront, Calendar } from "lucide-react";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import InfoRow from "../../components/ui/InfoRow";
import { useAdmin } from "../../hooks/useAdmin";
import Loader from "../../components/ui/Loader";
import BackButton from "../../components/ui/BackButton";
import type { Message, ModalStatus, UpdatePayload } from "../../types";
import { ApiError } from "../../../utils/ApiError";
import StatusModal from "../../components/ui/StatusModal";
import { getGradient } from "../../utils/sbs";
import UniversalActionButton from "../../components/ui/UniversalActionButton";
import EmptyState from "../../components/ui/EmptyState";
import UniversalUpdateModal from "../../components/ui/UniversalUpdateModal";

const ModeDetailView: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { modeId, title, subtitle } =
    (location.state as { modeId: string; title: string; subtitle: string }) ||
    {};
  const { mode, getModeById, loading, deleteMode, updateMode } = useAdmin();
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const onClose = () => {
    if (msg?.isNavigate) {
      navigate("/admin/modes", { replace: true });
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

  const handleDeleteMode = async () => {
    if (!modeId) {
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
    setDeleteLoading(true);
    try {
      await deleteMode(modeId);
      setMsg({
        type: "success",
        text: "Mode deleted successfully.",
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
    if (!mode) {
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
      await updateMode(mode?._id, data);
      await getModeById(mode._id);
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
    if (modeId) {
      getModeById(modeId);
    }
  }, [getModeById, modeId]);

  return (
    <>
      <div className="max-w-8xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
          <div
            className={`bg-linear-to-r ${getGradient(
              "mode",
            )} px-6 py-6 text-white rounded-t-2xl`}
          >
            <div className="flex items-center justify-between mb-4">
              <BackButton title="Back" />
              <UniversalActionButton
                editTitle="Edit Mode"
                onEdit={() => setShowEdit(true)}
                deleteTitle="Delete Mode"
                onDelete={onDelete}
              />
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <BringToFront className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{mode?.title ?? title}</h2>
                <p className="text-purple-100 text-sm">
                  Mode ID: {subtitle || mode?.modeId}
                </p>
              </div>
            </div>

            {mode && (
              <Badge variant={mode.isActive ? "success" : "danger"}>
                {mode.isActive ? "Active" : "Inactive"}
              </Badge>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
              <Loader size="md" text="Loading mode details..." />
            </div>
          ) : (
            <div className="p-6">
              {mode ? (
                <Card className="p-6 mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Mode Details
                  </h3>
                  <dl>
                    <InfoRow label="Mode ID" value={mode.modeId} />
                    <InfoRow label="Database ID" value={mode._id} />
                    <InfoRow
                      label="Status"
                      value={mode.isActive ? "Active" : "Inactive"}
                    />
                    <InfoRow label="Description" value={mode.description} />
                    <InfoRow
                      label="Created At"
                      value={formatDateUTC(mode.createdAt)}
                      icon={<Calendar className="w-4 h-4" />}
                    />
                    <InfoRow
                      label="Updated At"
                      value={formatDateUTC(mode.updatedAt)}
                      icon={<Calendar className="w-4 h-4" />}
                    />
                  </dl>
                </Card>
              ) : (
                <EmptyState
                  icon={BringToFront}
                  iconColor="text-gray-600 dark:text-gray-300"
                  title="No Mode Details Found"
                  description="This mode doesn't have any details available yet."
                />
              )}
            </div>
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
              : `Delete ${mode?.title}?`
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
        key={modeId + showEdit}
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        modalTitle="Edit Mode"
        nameLabel="Mode Name"
        descriptionLabel="Description"
        defaultTitle={mode ? mode.title : ""}
        defaultStatus={mode ? mode.isActive : false}
        defaultDescription={mode ? mode.description : ""}
        onSubmit={handleUpdate}
        loading={updateLoading}
      />
    </>
  );
};

export default ModeDetailView;
