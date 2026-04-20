import { useCallback, useEffect, useMemo, useState, type FC } from "react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Table, { type Pagination } from "../../components/ui/Table";
import { Plus, Clipboard, Link, Loader2 } from "lucide-react";
import { useAdmin } from "../../hooks/useAdmin";
import type { Column, Campaign, Message, ModalStatus } from "../../types";
import { formatDate } from "../../utils/formatted";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../../../utils/ApiError";

const AdminCampaignsPage: FC = () => {
  const navigate = useNavigate();
  const { campaigns, getAllCampaigns, loading, pagination, generateCampaignLink } = useAdmin() as any;
  const [msg, setMsg] = useState<Message | null>(null);
  const [modalType, setModalType] = useState<ModalStatus>({ isOpen: false, type: null });
  const [copying, setCopying] = useState<string | null>(null);

  const columns: Column<Campaign>[] = [
    { key: "title", label: "Campaign Name" },
    { key: "campaignId", label: "Campaign ID" },
    {
      key: "isActive",
      label: "Status",
      render: (row) => {
        const expired = row.expiresAt ? new Date(row.expiresAt) < new Date() : false;
        return (
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${expired ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
            {expired ? "Expired" : "Active"}
          </span>
        );
      },
    },
    {
      key: "expiresAt",
      label: "Expiry Date",
      render: (row) => <span>{row.expiresAt ? formatDate(row.expiresAt) : "N/A"}</span>,
    },
    {
      key: "_id",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            onClick={async (e?: any) => {
              e?.stopPropagation();
              try {
                setCopying(row.campaignId);
                const res = await generateCampaignLink(row.campaignId);
                if (res.success && res.data?.url) {
                  await navigator.clipboard.writeText(res.data.url);
                  setMsg({ type: "success", text: "Magic link copied to clipboard" });
                  setModalType({ isOpen: true, type: "success" });
                } else {
                  setMsg({ type: "error", text: res.message || "Unable to generate link" });
                  setModalType({ isOpen: true, type: "error" });
                }
              } catch (err) {
                if (err instanceof ApiError) {
                  setMsg({ type: "error", text: err.message });
                } else {
                  setMsg({ type: "error", text: "Something went wrong" });
                }
                setModalType({ isOpen: true, type: "error" });
              } finally {
                setCopying(null);
              }
            }}
            variant="primary"
            className="flex items-center gap-2"
          >
            {copying === row.campaignId ? (
              <span className="flex items-center gap-2"><Loader2 className="animate-spin w-4 h-4" /> Copying...</span>
            ) : (
              <span className="flex items-center gap-2"><Link className="w-4 h-4" /> Copy Magic Link</span>
            )}
          </Button>
        </div>
      ),
    },
  ];

  const onAdd = () => navigate("/admin/campaigns/create");

  useEffect(() => {
    getAllCampaigns();
  }, [getAllCampaigns]);

  const paginationItem: Pagination = useMemo(
    () => ({
      page: pagination?.page ?? 1,
      pageSize: pagination?.limit ?? 20,
      total: pagination?.total ?? (campaigns ? campaigns.length : 0),
      onChange: () => {},
      type: "Campaigns",
    }),
    [pagination, campaigns],
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Campaigns</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Manage promo campaigns</p>
        </div>
        <Button onClick={onAdd} icon={Plus}>Create Campaign</Button>
      </div>

      <Card>
        <Table<Campaign>
          columns={columns}
          data={campaigns}
          loading={loading}
          pagination={paginationItem}
        />
      </Card>
    </div>
  );
};

export default AdminCampaignsPage;
