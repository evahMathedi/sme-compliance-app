import "./globals.css";

import { AuthProvider } from "@/providers/AuthProvider";
import { RegulationProvider } from "@/providers/RegulationProvider";
import { ProjectProvider } from "@/providers/ProjectProvider";
import { ModalProvider } from "@/providers/ModalProvider";
import { Toaster } from "sonner";

import AppErrorBoundary from "@/app/components/system/AppErrorBoundary";
import SessionBridge from "@/app/SessionBridge";
import Shell from "@/app/components/ui/Shell";
import { BootstrapClient } from "@/app/BootstrapClient";

export const metadata = {
  title: "Compliance OS",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-800">
        <AppErrorBoundary>
          <BootstrapClient />

          {/* ✅ SINGLE GLOBAL AUTH PROVIDER */}
          <AuthProvider>
            <SessionBridge>
              <RegulationProvider>
                <ProjectProvider>
                  <ModalProvider>
                    <Shell>{children}</Shell>
                  </ModalProvider>
                </ProjectProvider>
              </RegulationProvider>
            </SessionBridge>
          </AuthProvider>

          <Toaster richColors position="top-right" />
        </AppErrorBoundary>
      </body>
    </html>
  );
}
