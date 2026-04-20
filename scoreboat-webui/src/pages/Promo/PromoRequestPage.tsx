import { useState } from "react";
import { apiService } from "../../services/api.service";
import toast from "react-hot-toast";

const PromoRequestPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.requestPromoMagicLink(email);
      toast.success("If an account exists, a magic link has been sent.");
    } catch (err: any) {
      toast.error(err?.message || "Failed to request link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Get access</h2>
      <form onSubmit={submit}>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full p-2 border rounded mb-3"
        />
        <button
          className="w-full bg-blue-600 text-white py-2 rounded"
          disabled={loading}
        >
          {loading ? "Sending…" : "Send me access link"}
        </button>
      </form>
    </div>
  );
};

export default PromoRequestPage;
