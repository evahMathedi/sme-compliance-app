import "./globals.css";
import SessionBridge from "./SessionBridge";
import Shell from "./components/ui/Shell";
import { ProjectProvider } from "@/providers/ProjectProvider";
import { Toaster } from "sonner";
import { BootstrapClient } from "./BootstrapClient";
import { ModalProvider } from "@/providers/ModalProvider";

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
        <BootstrapClient />
        <SessionBridge>
          <ProjectProvider>
            <ModalProvider>
              <Shell>{children}</Shell>
            </ModalProvider>
          </ProjectProvider>
        </SessionBridge>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
