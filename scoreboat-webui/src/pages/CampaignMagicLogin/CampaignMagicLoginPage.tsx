import { useEffect, useState, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { apiService } from "../../services/api.service";
import { useAuth } from "../../hooks/useAuth";
import type { Message } from "../../types";

const CampaignMagicLoginPage: FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const navigate = useNavigate();
  const { getMe } = useAuth();
  const [countdown, setCountdown] = useState(3);
  const [message, setMessage] = useState<Message>({
    type: "loading",
    text: "Verifying your secure login link...",
  });

  useEffect(() => {
    if (!token) {
      window.location.replace("/login");
      return;
    }

    const doLogin = async () => {
      setStatus("loading");
      try {
        const res = await apiService.campaignMagicLogin(token);

        if (res?.success) {
          await getMe();
          setMessage({
            type: "success",
            text: "You're now securely logged in.",
          });
          setStatus("success");
        } else {
          throw new Error("Login failed");
        }
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { error?: { message?: string } } };
          message?: string;
        };

        const msg =
          axiosErr?.response?.data?.error?.message ||
          axiosErr?.message ||
          "This login link is invalid or has expired.";

        setMessage({
          type: "error",
          text: msg,
        });

        setStatus("error");
      }
    };

    doLogin();
  }, [getMe, token]);

  useEffect(() => {
    if (status !== "success") return;

    if (countdown === 0) {
      navigate("/profile", { replace: true });
      return;
    }

    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [status, countdown, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center -mt-20">
      <div className="relative w-full max-w-md">
        <div
          className="absolute inset-0 rounded-3xl blur-2xl 
          bg-indigo-500/10 dark:bg-indigo-600/10"
        />

        <div
          className="relative p-8 text-center rounded-2xl border shadow-xl
          bg-white/80 dark:bg-gray-900/80
          backdrop-blur-xl
          border-gray-200 dark:border-gray-700"
        >
          <div className="flex justify-center mb-5">
            {status === "loading" && (
              <div className="p-4 rounded-full bg-indigo-500/10">
                <Loader2
                  size={36}
                  className="animate-spin text-indigo-500 dark:text-indigo-400"
                />
              </div>
            )}

            {status === "success" && (
              <div className="p-4 rounded-full bg-green-500/10">
                <CheckCircle2
                  size={36}
                  className="text-green-500 dark:text-green-400"
                />
              </div>
            )}

            {status === "error" && (
              <div className="p-4 rounded-full bg-red-500/10">
                <XCircle size={36} className="text-red-500 dark:text-red-400" />
              </div>
            )}
          </div>

          <h1
            className="text-xl font-semibold mb-2 
            text-gray-900 dark:text-white"
          >
            {status === "loading" && "Signing you in..."}
            {status === "success" && "Login Successful"}
            {status === "error" && "Login Failed"}
          </h1>

          <p
            className="text-sm mb-6 
            text-gray-600 dark:text-gray-400"
          >
            {message.text}
          </p>

          {status === "success" && (
            <div
              className="text-sm mb-4 
              text-gray-500 dark:text-gray-400"
            >
              Redirecting in{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {countdown}s
              </span>
            </div>
          )}

          {status === "error" && (
            <a
              href="/login"
              className="inline-block w-full text-sm font-semibold px-6 py-2.5 rounded-lg
                bg-indigo-600 text-white
                hover:bg-indigo-500
                transition-all duration-200
                shadow-md hover:shadow-indigo-500/20"
            >
              Log in manually →
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignMagicLoginPage;
