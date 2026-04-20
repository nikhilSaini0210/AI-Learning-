import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { type FC } from "react";

interface Option {
  label: string;
  value: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  disabled?: boolean;
}

const FilterSelect: FC<FilterSelectProps> = ({
  label,
  value,
  onChange,
  options,
  disabled,
}) => {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>

      <Select.Root
        value={value || undefined}
        onValueChange={onChange}
        disabled={disabled}
      >
        <Select.Trigger asChild>
          <button
            type="button"
            className="
              w-full px-4 py-2.5 rounded-lg border
              bg-white dark:bg-gray-800
              border-gray-300 dark:border-gray-600
              text-gray-900 dark:text-gray-100
              flex items-center justify-between
              focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 outline-none
            "
          >
            <Select.Value placeholder={`Select ${label}`} />
            <ChevronDown className="w-4 h-4 opacity-70" />
          </button>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={4}
            className="
                z-1000
                rounded-lg shadow-lg border
                bg-white dark:bg-gray-800
                border-gray-200 dark:border-gray-700
                overflow-hidden
                w-(--radix-select-trigger-width)
                "
          >
            <Select.Viewport>
              {options.map((opt) => (
                <Select.Item
                  key={opt.value}
                  value={opt.value}
                  className="
                    px-3 py-2 text-sm cursor-pointer
                    text-gray-800 dark:text-gray-200
                    hover:bg-gray-100 dark:hover:bg-gray-700
                    flex items-center justify-between
                  "
                >
                  <Select.ItemText>{opt.label}</Select.ItemText>

                  <Select.ItemIndicator className="h-6 w-6 flex justify-center items-center rounded-full bg-indigo-100">
                    <Check className="w-4 h-4  text-indigo-600 dark:text-indigo-400" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
};

export default FilterSelect;
