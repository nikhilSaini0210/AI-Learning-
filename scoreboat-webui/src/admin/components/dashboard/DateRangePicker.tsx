import React, { useState, useRef, useEffect } from "react";
import { Calendar as CalendarIcon, X, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
}

type CalendarValue = Date | null | [Date | null, Date | null];

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dateRange, setDateRange] = useState<[Date, Date]>([
    new Date(startDate),
    new Date(endDate),
  ]);
  const calendarRef = useRef<HTMLDivElement>(null);
  const [selectedDays, setSelectedDays] = useState<
    "SEVEN" | "THIRTY" | "NINTY"
  >("THIRTY");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDateChange = (value: CalendarValue) => {
    if (Array.isArray(value) && value[0] && value[1]) {
      const [start, end] = value as [Date, Date];
      setDateRange([start, end]);
      onStartDateChange(start.toISOString().split("T")[0]);
      onEndDateChange(end.toISOString().split("T")[0]);
    }
  };

  const handlePresetClick = (days: number) => {
    const today = new Date();
    const pastDate = new Date(today.getTime() - days * 24 * 60 * 60 * 1000);
    setDateRange([pastDate, today]);
    onStartDateChange(pastDate.toISOString().split("T")[0]);
    onEndDateChange(today.toISOString().split("T")[0]);
    setIsOpen(false);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="relative" ref={calendarRef}>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-wrap items-center gap-4 bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-lg border border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
          <CalendarIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-medium">Date Range:</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-all text-sm font-medium text-gray-900 dark:text-white"
        >
          <span>{formatDate(dateRange[0])}</span>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <span>{formatDate(dateRange[1])}</span>
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSelectedDays("SEVEN");
              handlePresetClick(7);
            }}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedDays === "SEVEN" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300"}`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => {
              setSelectedDays("THIRTY");
              handlePresetClick(30);
            }}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedDays === "THIRTY" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300"}`}
          >
            Last 30 Days
          </button>
          <button
            onClick={() => {
              setSelectedDays("NINTY");
              handlePresetClick(90);
            }}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedDays === "NINTY" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300"}`}
          >
            Last 90 Days
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 mt-2 z-50 bg-white
             dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-4"
          >
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Select Date Range
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <div className="custom-calendar">
              <Calendar
                onChange={handleDateChange}
                value={dateRange}
                selectRange={true}
                className="border-0"
              />
            </div>

            <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
              >
                Apply
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DateRangePicker;
