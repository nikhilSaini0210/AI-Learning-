import { ChevronRight, X, type LucideIcon } from "lucide-react";
import { type FC } from "react";
import type { PublicCatalogItem } from "../../types";
import Loader from "../Loader/Loader";

interface ModalProps {
  isOpen: boolean;
  header: string;
  onClose: () => void;
  items: PublicCatalogItem[];
  onSelectItem: (item: PublicCatalogItem) => void;
  currentItem?: PublicCatalogItem | null;
  icon: LucideIcon;
  loading?: boolean;
}

const SelectModal: FC<ModalProps> = ({
  header,
  isOpen,
  onClose,
  items,
  onSelectItem,
  currentItem,
  icon: Icon,
  loading,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {header}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {loading ? (
          <Loader />
        ) : (
          <div
            className="max-h-96 overflow-y-auto [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:hidden"
            style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
          >
            {items.map((item) => (
              <button
                key={item._id}
                onClick={() => {
                  onSelectItem(item);
                  onClose();
                }}
                className={`w-full flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors ${
                  currentItem?._id === item._id
                    ? "bg-blue-50 dark:bg-blue-900/20"
                    : ""
                }`}
              >
                <div className="shrink-0 w-12 h-12 rounded-xl bg-linear-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {item.title}
                  </h3>
                </div>

                <ChevronRight className="w-5 h-5 text-gray-400 dark:text-gray-500" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SelectModal;
