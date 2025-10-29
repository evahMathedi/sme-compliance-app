import "./globals.css";
import SessionBridge from "./SessionBridge";
import Shell from "./components/Shell";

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
        <SessionBridge>
          <Shell>{children}</Shell>
        </SessionBridge>
      </body>
    </html>
  );
}
