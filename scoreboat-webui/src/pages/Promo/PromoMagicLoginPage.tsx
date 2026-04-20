import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { apiService } from "../../services/api.service";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";

const PromoMagicLoginPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getMe } = useAuth();

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      toast.error("Token missing");
      navigate("/login");
      return;
    }

    (async () => {
      try {
        const res = await apiService.promoMagicLogin(token);
        if (res.success) {
          toast.success("Logged in");
          try {
            // Refresh auth state so AuthContext picks up the logged-in user
            await getMe();
          } catch (e) {
            // ignore: if getMe fails, user will still have tokens in storage
          }
          navigate("/dashboard");
        } else {
          toast.error(res.message || "Login failed");
          navigate("/login");
        }
      } catch (err: any) {
        toast.error(err?.message || "Login failed");
        navigate("/login");
      }
    })();
  }, [searchParams, navigate]);

  return <div className="p-6">Processing login…</div>;
};

export default PromoMagicLoginPage;
