import { type FC } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "./lib/queryClient";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { AIProvider } from "./context/AIContext";
import { ExamProvider } from "./context/ExamContext";
import { BookmarkProvider } from "./context/BookmarkContext";
import { AdminProvider } from "./admin/context/AdminContext";
import { PWAProvider } from "./pwa";
import { PublicProvider } from "./context/PublicContext";

const Root: FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <PublicProvider>
          <AuthProvider>
            <PWAProvider
              enableInstallPrompt
              enableUpdatePrompt
              enableNetworkStatus
              autoUpdate={false}
              showPersistentOffline
            >
              <AdminProvider>
                <ExamProvider>
                  <AIProvider>
                    <BookmarkProvider>
                      <App />
                    </BookmarkProvider>
                  </AIProvider>
                </ExamProvider>
              </AdminProvider>
            </PWAProvider>
          </AuthProvider>
        </PublicProvider>
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};
export default Root;
