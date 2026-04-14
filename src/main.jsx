import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster, toast } from "react-hot-toast";
import App from "./App.jsx";
import { onForegroundMessage } from "./firebase.js";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 1000 * 60 * 5 },
  },
});

// Show foreground FCM push notifications as toasts
onForegroundMessage((payload) => {
  const title = payload.notification?.title || "MedBridge";
  const body = payload.notification?.body || "";
  toast(body ? `${title}: ${body}` : title, { duration: 6000 });
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: { fontFamily: "Montserrat, sans-serif", fontSize: "14px" },
          success: { iconTheme: { primary: "#43a047", secondary: "#fff" } },
          error: { iconTheme: { primary: "#e53935", secondary: "#fff" } },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);
