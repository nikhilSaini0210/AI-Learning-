export {};

declare global {
  namespace google.accounts.oauth2 {
    interface CodeClientConfig {
      client_id: string;
      scope: string;
      ux_mode?: "popup" | "redirect";
      redirect_uri?: string;
      state?: string;
      enable_serial_consent?: boolean;
      callback?: (response: TokenResponse) => void;
      error_callback?: (error: ErrorResponse) => void;
    }

    interface CodeClient {
      requestCode: () => void;
    }

    interface TokenResponse {
      code?: string;
      scope?: string;
      error?: string;
    }

    interface ErrorResponse {
      error: string;
      error_description?: string;
    }

    function initCodeClient(config: CodeClientConfig): CodeClient;
  }
}
