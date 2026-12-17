import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Noto_Sans_Myanmar,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  variable: "--font-myanmar",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "YAUNG NI (ရောင်နီ) — Small Moments. Real Skills. New Opportunities.",
  description:
    "Life-aware, demand-driven micro-learning and Evidence-Based Skill Passport connecting women at home to flexible, risk-screened remote micro-jobs.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFF8EE",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${jakarta.variable} ${myanmar.variable}`}
    >
      <body className="font-sans antialiased bg-[#FFF8EE] text-[#5C4435]">
        {children}
      </body>
    </html>
  );
}
