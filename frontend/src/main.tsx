import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { NextUIProvider } from "@nextui-org/react";
import "./index.css";
import { AppProvider } from "./AppProvider.tsx";
import { AuthProvider } from "./auth/AuthProvider.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <NextUIProvider>
      <AuthProvider>
        <AppProvider>
          <div className="dark min-h-screen w-full text-foreground">
            <App />
          </div>
        </AppProvider>
      </AuthProvider>
    </NextUIProvider>
  </StrictMode>
);
