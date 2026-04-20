import React, { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { Calendar as CalendarIcon, X } from "lucide-react";

interface CalendarFilterProps {
  label: string;
  value?: string;
  onChange: (date: string | null) => void;
}

const CalendarFilter: React.FC<CalendarFilterProps> = ({
  label,
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
        {label}
      </label>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-12 flex items-center justify-between 
                   px-4 py-2  rounded-lg 
                   bg-white dark:bg-gray-800 border border-gray-300
                    dark:border-gray-600
                   text-gray-900 dark:text-white 
                     outline-none
          focus:border-blue-500 dark:focus:border-blue-400
            focus:ring-2 focus:ring-blue-500/20"
      >
        <span className="text-sm">{value || "Select date"}</span>

        {value ? (
          <X
            className="w-4 h-4 opacity-70 hover:opacity-100 hover:text-red-500 cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
          />
        ) : (
          <CalendarIcon className="w-4 h-4 opacity-70" />
        )}
      </button>

      {open && (
        <div
          className="absolute z-50 mt-2 bg-white dark:bg-gray-800 
        border rounded-2xl shadow-2xl border-gray-200 dark:border-gray-700 p-4"
        >
          <Calendar
            value={value ? new Date(value) : null}
            onChange={(date) => {
              if (date instanceof Date) {
                const formatted = date.toLocaleDateString("en-CA");
                onChange(formatted);
                setOpen(false);
              }
            }}
            className="border-0"
          />
        </div>
      )}
    </div>
  );
};

export default CalendarFilter;
