import { useEffect, useRef } from "react";
import { config } from "../config";

export const useGoogleAuth = (onSuccess: (token: string) => Promise<void>) => {
  const clientRef = useRef<google.accounts.oauth2.CodeClient | null>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = config.googleCre.clientUrl;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      clientRef.current = google.accounts.oauth2.initCodeClient({
        client_id: config.googleCre.GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        ux_mode: "popup",
        callback: async (resp) => {
          if (resp.code) await onSuccess(resp.code);
        },
      });
    };

    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [onSuccess]);

  const triggerGoogleLogin = () => {
    if (clientRef.current) {
      clientRef.current.requestCode();
    }
  };

  return { triggerGoogleLogin };
};
