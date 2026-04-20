import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiService } from "../../services/api.service";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";

const PromoLandingPage = () => {
  const { campaignId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, getMe } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If already authenticated, attach campaign
    (async () => {
      if (!campaignId) return;
      if (isAuthenticated) {
        try {
          await apiService.attachCampaign(campaignId);
          await getMe();
          toast.success("Campaign attached");
          navigate("/dashboard");
        } catch (err: any) {
          toast.error(err?.message || "Failed to attach campaign");
        }
      }
    })();
  }, [campaignId, isAuthenticated, getMe, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignId) return;
    setLoading(true);
    try {
      const res = await apiService.claimCampaign(campaignId, email);
      if (res.success) {
        try { await getMe(); } catch (e) {}
        toast.success("Signed up and logged in");
        navigate("/dashboard");
      } else {
        toast.error(res.message || "Failed to claim campaign");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to claim campaign");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Promotional signup</h2>
      {!isAuthenticated ? (
        <form onSubmit={onSubmit} className="space-y-4">
          <input
            className="w-full p-2 border rounded"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
          <button className="px-4 py-2 bg-blue-600 text-white rounded" disabled={loading}>
            {loading ? "Processing..." : "Claim offer"}
          </button>
        </form>
      ) : (
        <div>Attaching campaign and redirecting…</div>
      )}
    </div>
  );
};

export default PromoLandingPage;
