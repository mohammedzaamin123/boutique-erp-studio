import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ResizeObserver from "resize-observer-polyfill";
import { AuthProvider } from "@/hooks/useAuth";
import App from "./App";
import "./index.css";

// Polyfill globalThis and ResizeObserver for iOS 12 Safari compatibility
if (typeof window !== "undefined") {
  if (!window.globalThis) {
    (window as any).globalThis = window;
  }
  if (!window.ResizeObserver) {
    window.ResizeObserver = ResizeObserver;
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 2 * 60_000,   // Instant tab/page switching for 2 minutes
      gcTime: 10 * 60_000,     // Keep cached data in memory for 10 minutes
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
