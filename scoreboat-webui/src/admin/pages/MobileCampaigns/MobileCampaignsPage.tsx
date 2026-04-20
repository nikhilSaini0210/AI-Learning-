import { useCallback, useEffect, useState, type FC } from "react";
import { useNavigate } from "react-router-dom";
import type { MobileCampaign } from "../../types";
import { Archive, ArchiveRestore, Download, Eye, Plus } from "lucide-react";
import { apiService } from "../../apiservice/api.service";
import { ApiError } from "../../../utils/ApiError";
import toast from "react-hot-toast";
import CreateCampaignModal from "../EmailCampaigns/CreateCampaignModal";

type Tab = "active" | "archived";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  processing:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  completed:
    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  failed: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
};

const PLAN_STYLES: Record<string, string> = {
  FREE: "border border-gray-300 text-gray-600 dark:text-gray-400",
  TRY: "border border-cyan-500 text-cyan-600 dark:text-cyan-400",
  PRO: "border border-indigo-500 text-indigo-600 dark:text-indigo-400",
};

const MobileCampaignsPage: FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("active");
  const [campaigns, setCampaigns] = useState<MobileCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [archivingId, setArchivingId] = useState<string | null>(null);

  const fetchCampaigns = useCallback(async (archived: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.listMobileCampaigns({ archived });
      if (res.success && res.data) setCampaigns(res.data.campaigns);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load campaigns",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaigns(tab === "archived");
  }, [fetchCampaigns, tab]);

  const handleArchive = async (id: string, archive: boolean) => {
    setArchivingId(id);
    try {
      await apiService.archiveMobileCampaign(id, archive);
      toast.success(archive ? "Campaign archived" : "Campaign restored");
      await fetchCampaigns(tab === "archived");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Action failed");
    } finally {
      setArchivingId(null);
    }
  };

  const handleCreated = (campaign: MobileCampaign) => {
    setShowModal(false);
    navigate(`/admin/mobile-campaigns/${campaign._id}`);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Mobile Campaigns
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Bulk user creation for mobile outreach
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-linear-to-r from-indigo-600 to-cyan-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow hover:opacity-90 transition"
        >
          <Plus size={16} /> New Campaign
        </button>
      </div>

      <div className="flex gap-2">
        {(["active", "archived"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm rounded-lg transition ${
              tab === t
                ? "bg-indigo-600 text-white shadow"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
              {[
                "Campaign",
                "Plan",
                "Status",
                "Total",
                "Created",
                "Skipped",
                "Date",
                "Actions",
              ].map((h) => (
                <th
                  key={h}
                  className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center">
                  <div className="flex justify-center">
                    <div className="animate-spin h-8 w-8 border-b-2 border-indigo-500 rounded-full" />
                  </div>
                </td>
              </tr>
            ) : campaigns.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-gray-500">
                  {tab === "archived"
                    ? "No archived campaigns"
                    : "No campaigns yet 🚀"}
                </td>
              </tr>
            ) : (
              campaigns.map((c) => (
                <tr
                  key={c._id}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition"
                >
                  <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                    {c.name}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-xs px-3 py-1 rounded-full ${PLAN_STYLES[c.planType]}`}
                    >
                      {c.planType}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-xs px-3 py-1 rounded-full capitalize ${STATUS_STYLES[c.status]}`}
                    >
                      {c.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                    {c.totalPhones}
                  </td>

                  <td className="px-5 py-4 text-green-600 dark:text-green-400">
                    {c.created}
                  </td>

                  <td className="px-5 py-4 text-yellow-600 dark:text-yellow-400">
                    {c.skipped}
                  </td>

                  <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                    {new Date(c.createdAt).toLocaleDateString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          navigate(`/admin/mobile-campaigns/${c._id}`)
                        }
                        className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline text-xs"
                      >
                        <Eye size={14} /> View
                      </button>

                      {c.status === "completed" && (
                        <button
                          onClick={() =>
                            void apiService.downloadMobileTokenReport(c._id)
                          }
                          className="flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:underline text-xs"
                        >
                          <Download size={14} /> Report
                        </button>
                      )}

                      {tab === "active" ? (
                        <button
                          disabled={archivingId === c._id}
                          onClick={() => handleArchive(c._id, true)}
                          className="flex items-center gap-1 text-gray-500 hover:text-orange-500 text-xs"
                        >
                          <Archive size={14} /> Archive
                        </button>
                      ) : (
                        <button
                          disabled={archivingId === c._id}
                          onClick={() => handleArchive(c._id, false)}
                          className="flex items-center gap-1 text-gray-500 hover:text-green-500 text-xs"
                        >
                          <ArchiveRestore size={14} /> Restore
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <CreateCampaignModal
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
          type="Mobile"
        />
      )}
    </div>
  );
};

export default MobileCampaignsPage;
