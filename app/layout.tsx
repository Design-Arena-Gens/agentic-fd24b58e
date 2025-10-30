import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WhatsApp Quotation Automation",
  description:
    "End-to-end automation blueprint for WhatsApp-based quoting workflows using AI and Google Sheets."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">
        <div className="min-h-screen">{children}</div>
      </body>
    </html>
  );
}
