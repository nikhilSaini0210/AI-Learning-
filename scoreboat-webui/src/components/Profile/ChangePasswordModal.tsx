import { type FC, useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, X } from "lucide-react";
import { useForm } from "react-hook-form";
import Input from "../ui/Input";
import Button from "../ui/Button";
import type { ChangePasswordForm, Message } from "../../types";
import { yupResolver } from "@hookform/resolvers/yup";
import { changePasswordSchema } from "../../utils/validation.schemas";
import { useAuth } from "../../hooks/useAuth";

interface Props {
  open: boolean;
  onClose: () => void;
}

const ChangePasswordModal: FC<Props> = ({ open, onClose }) => {
  const { changePassword } = useAuth();
  const [message, setMessage] = useState<Message | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, touchedFields, dirtyFields, isSubmitted },
  } = useForm<ChangePasswordForm>({
    resolver: yupResolver(changePasswordSchema),
    mode: "all",
    reValidateMode: "onChange",
  });

  const showFieldError = (fieldName: keyof ChangePasswordForm): boolean =>
    Boolean(
      (touchedFields[fieldName] || dirtyFields[fieldName] || isSubmitted) &&
      errors[fieldName],
    );

  const handleClose = useCallback(() => {
    if (loading) return;
    reset();
    setMessage(null);
    onClose();
  }, [loading, onClose, reset, setMessage]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) handleClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [handleClose, loading]);

  useEffect(() => {
    if (message?.type === "success") {
      const t = setTimeout(() => {
        handleClose();
      }, 1800);
      return () => clearTimeout(t);
    }
  }, [handleClose, message]);

  const onSubmit = async (data: ChangePasswordForm): Promise<void> => {
    setLoading(true);
    setMessage(null);
    try {
      await changePassword(data.newPassword, data.confirmNewPassword);
      setMessage({ type: "success", text: "Password changed successfully" });
      reset({ newPassword: "", confirmNewPassword: "" });
      //   onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        const errorMessage = err.message;
        setMessage({
          type: "error",
          text: errorMessage ?? "Failed to change password",
        });
      }
      setMessage({ type: "error", text: "Failed to change password" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-gray-900
                         rounded-2xl shadow-2xl border
                         border-gray-200 dark:border-gray-700
                         p-6 relative"
            >
              <button
                disabled={loading}
                onClick={handleClose}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>

              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Change Password
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Update your account password securely
              </p>

              <AnimatePresence>
                {message && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`mt-4 text-sm px-4 py-3 rounded-lg flex gap-2 ${
                      message.type === "success"
                        ? "bg-green-50 text-green-800 dark:bg-green-900/40"
                        : "bg-red-50 text-red-800 dark:bg-red-900/40"
                    }`}
                  >
                    {message.type === "success" ? (
                      <CheckCircle className="w-5 h-5 animate-bounce" />
                    ) : (
                      <XCircle className="w-5 h-5 animate-pulse" />
                    )}
                    {message.text}
                  </motion.div>
                )}
              </AnimatePresence>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5 mt-5"
              >
                <Input
                  label="New Password"
                  type="password"
                  helperText="Password should contain a minimum of 8 characters."
                  placeholder="••••••••"
                  error={
                    showFieldError("newPassword")
                      ? errors.newPassword?.message
                      : undefined
                  }
                  showPasswordToggle
                  {...register("newPassword")}
                />

                <Input
                  label="Confirm Password"
                  type="password"
                  placeholder="••••••••"
                  error={
                    showFieldError("confirmNewPassword")
                      ? errors.confirmNewPassword?.message
                      : undefined
                  }
                  showPasswordToggle
                  {...register("confirmNewPassword")}
                />

                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={loading}
                    onClick={handleClose}
                    size="sm"
                  >
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    loading={loading}
                    disabled={loading}
                    size="sm"
                    className="bg-linear-to-r
                      from-indigo-500 to-purple-600
                      hover:from-indigo-600 hover:to-purple-700
                      text-white"
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ChangePasswordModal;
