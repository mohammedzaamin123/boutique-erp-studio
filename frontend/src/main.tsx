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
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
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
