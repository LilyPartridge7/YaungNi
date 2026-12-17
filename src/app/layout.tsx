import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YAUNG NI (ရောင်နီ) — Small Moments. Real Skills. New Opportunities.",
  description:
    "Life-aware, demand-driven micro-learning and Evidence-Based Skill Passport connecting women at home to flexible, risk-screened remote micro-jobs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased selection:bg-orange-200 selection:text-[#123955]">
        {children}
      </body>
    </html>
  );
}
