import { useCallback, useEffect, useRef, useState, type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { MobileCampaign } from "../../types";
import { apiService } from "../../apiservice/api.service";
import { ApiError } from "../../../utils/ApiError";
import { ArrowLeft, Download } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  created:
    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  skipped:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
  failed: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
};

const CAMPAIGN_STATUS_STYLES: Record<string, string> = {
  pending: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  processing:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  completed:
    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  failed: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
};

const MobileCampaignDetailPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<MobileCampaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollCount = useRef(0);

  const fetchCampaign = useCallback(async () => {
    if (!id) return;
    try {
      const res = await apiService.getMobileCampaignById(id);
      if (res.success && res.data) setCampaign(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load campaign",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCampaign();
  }, [fetchCampaign]);

  useEffect(() => {
    if (!campaign) return;

    if (campaign.status === "processing") {
      pollRef.current = setInterval(() => {
        pollCount.current++;
        if (pollCount.current > 120) {
          clearInterval(pollRef.current!);
          return;
        }
        fetchCampaign();
      }, 2000);
    } else {
      if (pollRef.current) clearInterval(pollRef.current);
    }

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [campaign, fetchCampaign]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
      </div>
    );

  if (error || !campaign)
    return (
      <div className="p-6 text-red-500 dark:text-red-400">
        {error ?? "Campaign not found"}
      </div>
    );

  const stats = [
    {
      label: "Total Phones",
      value: campaign.totalPhones,
      color: "text-gray-900 dark:text-white",
    },
    {
      label: "Created",
      value: campaign.created,
      color: "text-green-600 dark:text-green-400",
    },
    {
      label: "Skipped",
      value: campaign.skipped,
      color: "text-yellow-600 dark:text-yellow-400",
    },
    {
      label: "Failed",
      value: campaign.failed,
      color: "text-red-600 dark:text-red-400",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <button
        onClick={() => navigate("/admin/mobile-campaigns")}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-white transition"
      >
        <ArrowLeft size={16} /> Back to Campaigns
      </button>

      <div className="bg-linear-to-br from-indigo-500/10 to-cyan-500/10 dark:from-indigo-900/20 dark:to-cyan-900/20 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {campaign.name}
            </h1>

            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs px-3 py-1 rounded-full border border-indigo-400 text-indigo-600 dark:text-indigo-400">
                {campaign.planType}
              </span>

              <span
                className={`text-xs px-3 py-1 rounded-full capitalize ${CAMPAIGN_STATUS_STYLES[campaign.status]}`}
              >
                {campaign.status}
                {campaign.status === "processing" && (
                  <span className="ml-1 animate-pulse">...</span>
                )}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => void apiService.downloadMobileTemplate()}
              className="flex items-center gap-1 text-xs px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-indigo-500 hover:text-indigo-600 transition"
            >
              <Download size={14} /> Template
            </button>

            {campaign.status === "completed" && (
              <button
                onClick={() =>
                  void apiService.downloadMobileTokenReport(campaign._id)
                }
                className="flex items-center gap-1 text-xs px-4 py-2 rounded-lg bg-linear-to-r from-cyan-500 to-indigo-500 text-white hover:opacity-90 transition"
              >
                <Download size={14} /> Export CSV
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 text-center hover:shadow-md hover:-translate-y-1 transition-all"
          >
            <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {campaign.status === "processing" && (
        <div className="px-4 py-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-sm">
          ⚡ Processing in progress — auto updating...
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          User Creation Results
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-t border-b border-gray-200 text-gray-700 dark:text-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <th className="px-4 py-3 text-left text-xs">#</th>
              <th className="px-4 py-3 text-left text-xs">Phone</th>
              <th className="px-4 py-3 text-left text-xs">Status</th>
              <th className="px-4 py-3 text-left text-xs">Note</th>
            </tr>
          </thead>

          <tbody>
            {(campaign.results ?? []).map((row, i) => (
              <tr
                key={i}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition"
              >
                <td className="px-4 py-3 text-gray-400">{i + 1}</td>

                <td className="px-4 py-3 text-gray-800 dark:text-gray-300 font-medium">
                  {row.phone}
                </td>

                <td className="px-4 py-3">
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${STATUS_STYLES[row.status]}`}
                  >
                    {row.status}
                  </span>
                </td>

                <td className="px-4 py-3 text-gray-500 text-xs">
                  {row.note ?? "—"}
                </td>
              </tr>
            ))}

            {(campaign.results ?? []).length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-10 text-center text-gray-500"
                >
                  {campaign.status === "pending"
                    ? "Processing not started yet"
                    : "No results available"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MobileCampaignDetailPage;
