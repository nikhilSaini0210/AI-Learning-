import { useState, type FC } from "react";
import { X, Loader2 } from "lucide-react";
import { apiService } from "../../apiservice/api.service";
import type { QuestionBankItem, CreateQuestionBankPayload } from "../../types";
import { ApiError } from "../../../utils/ApiError";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";

interface Props {
  editItem: QuestionBankItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

const DIFFICULTIES = ["easy", "medium", "hard"] as const;

const QuestionBankForm: FC<Props> = ({ editItem, onClose, onSuccess }) => {
  const isEdit = !!editItem;

  const [form, setForm] = useState<CreateQuestionBankPayload>({
    examId: editItem?.examId ?? "",
    subjectId: editItem?.subjectId ?? "",
    topic: editItem?.topic ?? "",
    question: editItem?.question ?? "",
    options: editItem?.options ?? ["", "", "", ""],
    answer: editItem?.answer ?? 0,
    explanation: editItem?.explanation ?? "",
    difficulty: editItem?.difficulty ?? "medium",
    keywords: editItem?.keywords ?? [],
    year: editItem?.year ?? null,
    source: editItem?.source ?? "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [keywordsInput, setKeywordsInput] = useState(
    editItem?.keywords?.join(", ") ?? ""
  );

  const set = (field: keyof CreateQuestionBankPayload, value: unknown) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const setOption = (idx: number, value: string) => {
    const opts = [...form.options] as [string, string, string, string];
    opts[idx] = value;
    set("options", opts);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.options.some((o) => !o.trim())) {
      setError("All four answer options are required.");
      return;
    }

    setLoading(true);

    const payload: CreateQuestionBankPayload = {
      ...form,
      keywords: keywordsInput
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
    };

    try {
      if (isEdit) {
        await apiService.updateQuestionBankItem(editItem._id, payload);
      } else {
        await apiService.createQuestionBankItem(payload);
      }
      onSuccess();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to save question"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEdit ? "Edit Question" : "Add Question to Bank"}
          </h2>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Exam ID *
              </label>
              <Input
                value={form.examId}
                onChange={(e) => set("examId", e.target.value)}
                placeholder="e.g. UPSC, JEE, SSC"
                required
                disabled={isEdit}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Subject ID *
              </label>
              <Input
                value={form.subjectId}
                onChange={(e) => set("subjectId", e.target.value)}
                placeholder="e.g. polity, physics"
                required
                disabled={isEdit}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Topic *
            </label>
            <Input
              value={form.topic}
              onChange={(e) => set("topic", e.target.value)}
              placeholder="e.g. Fundamental Rights"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Question *
            </label>
            <textarea
              value={form.question}
              onChange={(e) => set("question", e.target.value)}
              rows={3}
              required
              placeholder="Enter the full question text..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Options * (select correct answer)
            </label>
            {(["A", "B", "C", "D"] as const).map((letter, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="answer"
                  checked={form.answer === idx}
                  onChange={() => set("answer", idx as 0 | 1 | 2 | 3)}
                  className="text-indigo-600"
                />
                <span className="text-sm font-medium w-6 text-gray-600 dark:text-gray-400">
                  {letter})
                </span>
                <Input
                  value={form.options[idx]}
                  onChange={(e) => setOption(idx, e.target.value)}
                  placeholder={`Option ${letter}`}
                  required
                  className="flex-1"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Difficulty *
              </label>
              <select
                value={form.difficulty}
                onChange={(e) =>
                  set(
                    "difficulty",
                    e.target.value as "easy" | "medium" | "hard"
                  )
                }
                required
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Year (optional)
              </label>
              <Input
                type="number"
                value={form.year ?? ""}
                onChange={(e) =>
                  set("year", e.target.value ? Number(e.target.value) : null)
                }
                placeholder="e.g. 2022"
                min={1990}
                max={2100}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Keywords (comma-separated, optional)
            </label>
            <Input
              value={keywordsInput}
              onChange={(e) => setKeywordsInput(e.target.value)}
              placeholder="e.g. Article 19, Freedom of Speech"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Source (optional)
            </label>
            <Input
              value={form.source ?? ""}
              onChange={(e) => set("source", e.target.value)}
              placeholder="e.g. UPSC Prelims 2022"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Explanation (optional)
            </label>
            <textarea
              value={form.explanation ?? ""}
              onChange={(e) => set("explanation", e.target.value)}
              rows={2}
              placeholder="Explain why the correct answer is right..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Add to Draft"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionBankForm;
