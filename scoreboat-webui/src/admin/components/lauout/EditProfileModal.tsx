// components/EditProfileModal.tsx
import { type FC, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, X } from "lucide-react";
import Input from "../ui/Input";
import { ApiError } from "../../../utils/ApiError";
import { apiService } from "../../apiservice/api.service";
import { useAuth } from "../../../hooks/useAuth";
import Alert from "../ui/Alert";
import Button from "../ui/Button";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialUsername: string;
}

const EditProfileModal: FC<Props> = ({ isOpen, onClose, initialUsername }) => {
  const { getMe } = useAuth();
  const [username, setUsername] = useState(initialUsername);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<{ type: string; text: string } | null>(
    null,
  );
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setUsername(initialUsername);
  }, [initialUsername]);

  const handleClose = () => {
    setPassword("");
    setConfirmPassword("");
    setError(null);
    setSuccess("");
    onClose?.();
  };

  const handleSubmit = async () => {
    if (password && password.length < 8) {
      return setError({
        type: "password",
        text: "Password must be at least 8 characters.",
      });
    }

    if (password && password !== confirmPassword) {
      return setError({ type: "confirm", text: "Passwords do not match." });
    }

    setIsLoading(true);
    setError(null);
    setSuccess("");

    try {
      const response = await apiService.updateAdminProfile({
        username,
        password: password || undefined,
      });

      if (response.success) {
        setSuccess(response.message ?? "Profile updated successfully.");
        await getMe();
        handleClose();
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setError({
          type: "default",
          text:
            error.message ?? "Unable to delete plan. Please try again later.",
        });
      } else {
        setError({
          type: "default",
          text: "Something went wrong. Please try again later.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-90"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.div
            className="fixed inset-0 z-100 flex items-center justify-center px-4"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25 }}
          >
            <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6 relative">
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <X size={18} className="text-gray-900 dark:text-white" />
              </button>

              <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-6">
                Edit Profile
              </h2>

              {error?.type === "default" && (
                <Alert type="error" message={error.text} />
              )}

              {success && <Alert type="success" message={success} />}

              <div className="space-y-4">
                <Input
                  label="Username"
                  type="text"
                  value={username}
                  placeholder="Enter admin name"
                  onChange={(e) => setUsername(e.target.value)}
                />

                <Input
                  label="Password"
                  type="password"
                  value={password}
                  placeholder="Leave blank if unchanged"
                  onChange={(e) => setPassword(e.target.value)}
                  showPasswordToggle
                  error={error?.type === "password" ? error.text : ""}
                />

                {password && (
                  <Input
                    label="Confirm Password"
                    type="password"
                    value={confirmPassword}
                    placeholder="••••••••"
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    showPasswordToggle
                    error={error?.type === "confirm" ? error.text : ""}
                  />
                )}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Button onClick={handleClose} variant="secondary">
                  Cancel
                </Button>

                <Button variant="primary" onClick={handleSubmit}>
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default EditProfileModal;
