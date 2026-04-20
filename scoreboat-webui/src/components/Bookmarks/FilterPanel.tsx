import { type FC } from "react";
import type {
  BookmarkFilters,
  BookmarkType,
  // Difficulty,
  SortOrder,
} from "../../types";
import FilterSelect from "../ui/FilterSelect";

interface Props {
  filters: BookmarkFilters;
  setFilters: (filters: BookmarkFilters) => void;
  subjects: string[];
}

const FilterPanel: FC<Props> = ({ filters, setFilters, subjects }) => {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 sm:p-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <FilterSelect
          label="Type"
          value={filters.type}
          onChange={(v) => setFilters({ ...filters, type: v as BookmarkType })}
          options={[
            { label: "All", value: "all" },
            { label: "Questions", value: "question" },
            { label: "Flashcards", value: "flashcard" },
          ]}
        />

        <FilterSelect
          label="Subject"
          value={filters.subject}
          onChange={(v) => setFilters({ ...filters, subject: v })}
          options={[
            { label: "All", value: "all" },
            ...subjects.map((s) => ({ label: s, value: s })),
          ]}
        />

        {/* <FilterSelect
          label="Difficulty"
          value={filters.difficulty}
          onChange={(v) =>
            setFilters({ ...filters, difficulty: v as Difficulty })
          }
          options={[
            { label: "All", value: "all" },
            { label: "Easy", value: "easy" },
            { label: "Medium", value: "medium" },
            { label: "Hard", value: "hard" },
          ]}
        /> */}

        <FilterSelect
          label="Sort By"
          value={filters.sortOrder}
          onChange={(v) =>
            setFilters({ ...filters, sortOrder: v as SortOrder })
          }
          options={[
            { label: "Newest First", value: "desc" },
            { label: "Oldest First", value: "asc" },
          ]}
        />
      </div>
    </div>
  );
};

export default FilterPanel;
