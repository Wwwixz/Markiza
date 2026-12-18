import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://markizatd.ru";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Маркиза ТД — Перголы, маркизы и остекление террас в Санкт-Петербурге",
    template: "%s | Маркиза ТД",
  },
  description:
    "Производство, продажа и монтаж алюминиевых биоклиматических и тентовых пергол, маркиз, гильотинного и раздвижного остекления террас, автоматики Somfy. Бесплатный замер и 3D-проект.",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "Маркиза ТД",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={manrope.variable}>
      <body className="min-h-dvh bg-[#F7F5F2] text-[#181A1B] font-sans antialiased selection:bg-[#B86B43]/20 selection:text-[#181A1B]">
        {children}
      </body>
    </html>
  );
}
