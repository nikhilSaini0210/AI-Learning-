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
}

const ALL_SENTINEL = "__all__";

const FilterSelectUI: FC<FilterSelectProps> = ({
  label,
  value,
  onChange,
  options,
}) => {
  const internalValue = value === "" ? ALL_SENTINEL : value;
  const handleChange = (v: string) => onChange(v === ALL_SENTINEL ? "" : v);

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
        {label}
      </label>

      <Select.Root value={internalValue} onValueChange={handleChange}>
        <Select.Trigger
          className="
            w-full h-12 px-4
            flex items-center justify-between
            rounded-lg
           bg-white dark:bg-gray-800 border 
           border-gray-300 
           dark:border-gray-600
           text-gray-900 dark:text-white 
           outline-none
          focus:border-blue-500 dark:focus:border-blue-400
            focus:ring-2 focus:ring-blue-500/20
          "
        >
          <Select.Value />
          <ChevronDown className="w-4 h-4 opacity-70" />
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            position="popper"
            side="bottom"
            align="start"
            sideOffset={8}
            collisionPadding={12}
            className="
              z-50
              min-w-(--radix-select-trigger-width)
              max-h-[260px]
              overflow-y-auto
              rounded-xl
              bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700
              shadow-2xl
            "
          >
            <Select.Viewport className="p-2">
              {options.map((opt) => (
                <Select.Item
                  key={opt.value || ALL_SENTINEL}
                  value={opt.value === "" ? ALL_SENTINEL : opt.value}
                  className="
                    flex items-center justify-between
                    px-3 py-2
                    text-sm
                    rounded-lg
                    cursor-pointer
                    outline-none
                    dark:text-gray-200 text-gray-900
                    hover:bg-indigo-600
                    focus:bg-indigo-600
                  "
                >
                  <Select.ItemText>{opt.label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check className="w-4 h-4" />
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

export default FilterSelectUI;
