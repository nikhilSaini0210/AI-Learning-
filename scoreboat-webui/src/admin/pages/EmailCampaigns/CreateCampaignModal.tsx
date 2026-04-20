import { useState } from "react";
import { X, Upload, FileText, Loader2 } from "lucide-react";
import { apiService } from "../../apiservice/api.service";
import type { EmailCampaign, MobileCampaign } from "../../types";
import { ApiError } from "../../../utils/ApiError";

type CampaignTypeMap = {
  Email: EmailCampaign;
  Mobile: MobileCampaign;
};

interface Props<T extends "Email" | "Mobile"> {
  type: T;
  onClose: () => void;
  onCreated: (campaign: CampaignTypeMap[T]) => void;
}

const PLAN_TYPES = ["FREE", "TRY", "PRO"] as const;
type PlanType = (typeof PLAN_TYPES)[number];

const CreateCampaignModal = <T extends "Email" | "Mobile">({
  onClose,
  onCreated,
  type,
}: Props<T>) => {
  const [name, setName] = useState("");
  const [planType, setPlanType] = useState<PlanType>("FREE");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      setError("File must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    if (!f.name.endsWith(".csv")) {
      setError("Only CSV files are accepted.");
      e.target.value = "";
      return;
    }
    setFile(f);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Campaign name is required.");
      return;
    }
    if (!file) {
      setError("Please upload a CSV file.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (type === "Email") {
        const createRes = await apiService.createEmailCampaign({
          name: name.trim(),
          planType,
        });

        if (!createRes.success || !createRes.data)
          throw new Error("Failed to create campaign");

        const processRes = await apiService.processEmailCampaignCsv(
          createRes.data._id,
          file,
        );

        if (!processRes.success || !processRes.data)
          throw new Error("Failed to process CSV");

        onCreated(processRes.data as CampaignTypeMap[T]);
      } else {
        const createRes = await apiService.createMobileCampaign({
          name: name.trim(),
          planType,
        });

        if (!createRes.success || !createRes.data)
          throw new Error("Failed to create campaign");

        const processRes = await apiService.processMobileCampaignCsv(
          createRes.data._id,
          file,
        );

        if (!processRes.success || !processRes.data)
          throw new Error("Failed to process CSV");

        onCreated(processRes.data as CampaignTypeMap[T]);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const planColors: Record<PlanType, string> = {
    FREE: "border-gray-400 text-gray-600 dark:text-gray-400",
    TRY: "border-cyan-500 text-cyan-600 dark:text-cyan-400",
    PRO: "border-indigo-500 text-indigo-600 dark:text-indigo-400",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60 p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Create {type} Campaign
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Campaign Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. March 2026 Launch"
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
              Plan Type
            </label>
            <div className="flex gap-3">
              {PLAN_TYPES.map((pt) => (
                <button
                  key={pt}
                  onClick={() => setPlanType(pt)}
                  className={`flex-1 border-2 rounded-lg py-3 text-center transition-all ${
                    planType === pt
                      ? `${planColors[pt]} bg-gray-100 dark:bg-gray-800`
                      : "border-gray-300 dark:border-gray-700 text-gray-500 hover:border-gray-500"
                  }`}
                >
                  <div className="font-bold text-sm">{pt}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
              Upload {type} List (CSV)
            </label>

            <div className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-5 text-center hover:border-indigo-500 transition-colors">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />

              {file ? (
                <div className="flex items-center justify-center gap-2 text-green-500 dark:text-green-400">
                  <FileText size={18} />
                  <span className="text-sm">{file.name}</span>
                </div>
              ) : (
                <div className="text-gray-500 dark:text-gray-400 pointer-events-none">
                  <Upload size={24} className="mx-auto mb-2" />
                  <p className="text-sm">
                    Drop your CSV here or{" "}
                    <span className="text-indigo-500">browse</span>
                  </p>
                  <p className="text-xs mt-1">
                    One email per row · max 5,000 rows · 5 MB
                  </p>
                </div>
              )}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-gray-400 transition-colors"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 disabled:opacity-50 flex items-center gap-2 transition-colors"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {loading ? "Processing..." : "Create & Process"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCampaignModal;
