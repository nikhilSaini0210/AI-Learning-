import { useState, type FC } from "react";
import {
  X,
  Upload,
  FileText,
  Loader2,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { apiService } from "../../apiservice/api.service";
import type { BulkUploadResult } from "../../types";
import { ApiError } from "../../../utils/ApiError";
import Button from "../../components/ui/Button";

interface Props {
  onClose: () => void;
  onSuccess: (result: BulkUploadResult) => void;
}

const BulkUpload: FC<Props> = ({ onClose, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      if (f.size > 2 * 1024 * 1024) {
        setError("File must be 2 MB or smaller.");
        e.target.value = "";
        return;
      }
      setFile(f);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.bulkUploadQuestionBank(file);
      if (res.success && res.data) {
        onSuccess(res.data);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Bulk Upload Questions
          </h2>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-4">
          {error && (
            <div className="flex gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-mono overflow-x-auto">
            <p className="text-gray-500 dark:text-gray-400 font-sans font-medium mb-2 text-sm">
              CSV Column Order:
            </p>
            <p className="text-gray-700 dark:text-gray-300 whitespace-nowrap">
              examId, subjectId, topic, question, optionA, optionB, optionC,
              optionD, answer, difficulty, keywords*, year*, source*,
              explanation*
            </p>
            <p className="text-gray-500 dark:text-gray-400 mt-1 font-sans">
              * optional. answer = 0-3. keywords = comma-separated in quotes.
            </p>
            <p className="text-gray-400 dark:text-gray-500 font-sans mt-2">
              Or upload JSON (array of objects with same fields, options as
              array).
            </p>
          </div>

          <label className="relative flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-indigo-500 dark:hover:border-indigo-400 transition-colors">
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
              onChange={handleFileChange}
            />
            <div className="pointer-events-none flex flex-col items-center justify-center gap-2">
              {file ? (
                <>
                  <FileText className="w-8 h-8 text-indigo-500" />
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB — click to change
                  </p>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-gray-400" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Click to select a CSV or JSON file
                  </p>
                  <p className="text-xs text-gray-400">Max 2 MB, max 500 rows</p>
                </>
              )}
            </div>
          </label>

          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <CheckCircle className="w-4 h-4 text-green-500" />
            All uploaded questions are saved as{" "}
            <strong>Draft</strong> and require manual publish
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleUpload} disabled={!file || loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Uploading...
              </>
            ) : (
              "Upload"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BulkUpload;
