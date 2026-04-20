import { useState, type FC } from "react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import { useAdmin } from "../../hooks/useAdmin";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { ApiError } from "../../../utils/ApiError";

const AdminCampaignCreatePage: FC = () => {
  const navigate = useNavigate();
  const { createCampaign } = useAdmin() as any;
  const [name, setName] = useState("");
  const [durationDays, setDurationDays] = useState<number | "">(30);
  const [maxExams, setMaxExams] = useState<number | "">(0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!name) return;
    setLoading(true);
    try {
      const expiresAt = durationDays ? new Date(Date.now() + Number(durationDays) * 24 * 60 * 60 * 1000).toISOString() : null;
      const payload = {
        name,
        expiresAt,
        promoConfig: { maxExamsAllowed: Number(maxExams) || 0 },
      };
      const res = await createCampaign(payload);
      if (res.success) {
        navigate("/admin/campaigns");
      } else {
        throw new ApiError(res.message || "Failed to create campaign");
      }
    } catch (err) {
      // show simple alert for now
      if (err instanceof ApiError) {
        alert(err.message);
      } else {
        alert("Unable to create campaign. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Create Campaign</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Create a promo campaign and generate magic links</p>
        </div>
      </div>

      <Card>
        <form className="space-y-4 max-w-2xl" onSubmit={handleSubmit}>
          <Input label="Campaign Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., New Year Promo" />
          <Input label="Promo Duration (days)" type="number" value={String(durationDays)} onChange={(e) => setDurationDays(e.target.value ? Number(e.target.value) : "")} />
          <Input label="Max Exams Allowed" type="number" value={String(maxExams)} onChange={(e) => setMaxExams(e.target.value ? Number(e.target.value) : "")} />

          <div className="flex gap-3 pt-4">
            <Button disabled={loading} variant="primary" className="flex-1" type="submit">
              {loading ? (
                <span className="flex items-center justify-center gap-2"><Loader2 className="animate-spin w-5 h-5" /> Creating...</span>
              ) : (
                "Create"
              )}
            </Button>
            <Button disabled={loading} variant="secondary" onClick={() => navigate("/admin/campaigns")}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AdminCampaignCreatePage;
