import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar as CalendarIcon,
  X,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import Button from "../ui/Button";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    planType: "TRY" | "PRO";
    startDate?: string;
    customDuration?: number;
    customExams?: number;
  }) => void;
  loading?: boolean;
}

const CreateSubscriptionModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSubmit,
  loading,
}) => {
  const [planType, setPlanType] = useState<"TRY" | "PRO">("TRY");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [customDuration, setCustomDuration] = useState<number | undefined>();
  const [customExams, setCustomExams] = useState<number | undefined>();
  const [showCalendar, setShowCalendar] = useState(false);

  const onModalClose = () => {
    setPlanType("TRY");
    setStartDate(null);
    setCustomDuration(undefined);
    setCustomExams(undefined);
    setShowCalendar(false);
    onClose();
  };

  const handleSubmit = () => {
    onSubmit({
      planType,
      startDate: startDate?.toISOString().split("T")[0],
      customDuration,
      customExams,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 30 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100
                       rounded-2xl shadow-xl w-full max-w-md p-6 relative
                       border border-gray-200 dark:border-gray-800"
          >
            <button
              onClick={onModalClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-1">Create Subscription</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Choose a plan and configure details
            </p>
            <div className="mb-4">
              <p className="text-sm font-medium mb-2">Plan Type *</p>
              <div className="flex gap-2">
                {["TRY", "PRO"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setPlanType(type as "TRY" | "PRO")}
                    className={`flex-1 p-3 rounded-xl border text-sm font-medium transition
                      ${
                        planType === type
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200"
                      }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4 relative">
              <label className="text-sm font-medium flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-gray-500 dark:text-gray-300" />
                Start Date (Optional)
              </label>

              <button
                onClick={() => setShowCalendar(!showCalendar)}
                className="mt-2 w-full p-3  rounded-xl border bg-transparent
                           border-gray-300 dark:border-gray-700
                           flex items-center justify-between
                           text-left text-gray-900 dark:text-gray-100"
              >
                {startDate ? (
                  <span className="text-sm">
                    {startDate.toLocaleDateString("en-IN")}
                  </span>
                ) : (
                  <span className="text-sm">{"Select a date"}</span>
                )}

                {startDate ? (
                  <X
                    className="w-4 h-4 opacity-70 hover:opacity-100 hover:text-red-500 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setStartDate(null);
                    }}
                  />
                ) : (
                  <CalendarIcon className="w-4 h-4 opacity-70" />
                )}
              </button>

              {showCalendar && (
                <div className="absolute z-50 mt-2">
                  <Calendar
                    value={startDate}
                    onChange={(date) => {
                      setStartDate(date as Date);
                      setShowCalendar(false);
                    }}
                    minDate={new Date()}
                  />
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div>
                <label className="text-sm font-medium">
                  Custom Duration (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  className="mt-2 w-full p-3 rounded-xl border bg-transparent
                             border-gray-300 dark:border-gray-700
                             focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Optional"
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setCustomDuration(val > 0 ? val : undefined);
                  }}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Custom Exams</label>
                <input
                  type="number"
                  min={1}
                  className="mt-2 w-full p-3 rounded-xl border bg-transparent
                             border-gray-300 dark:border-gray-700
                             focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Optional"
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setCustomExams(val > 0 ? val : undefined);
                  }}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={onModalClose}>
                Cancel
              </Button>

              <Button
                variant="primary"
                disabled={loading}
                onClick={handleSubmit}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Create
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateSubscriptionModal;
