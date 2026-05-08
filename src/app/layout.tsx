import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "Survei Karakteristik Kepemimpinan",
  description:
    "Isi survei penilaian karakteristik kepemimpinan dalam diri. Jujur, rahasia, dan hanya butuh beberapa menit.",
  keywords: ["rohis", "kepemimpinan", "survei", "karakter", "pengembangan"],
  openGraph: {
    title: "Survei Karakteristik Kepemimpinan",
    description: "Ukur potensi kepemimpinanmu lewat survei singkat ini.",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.className}>
      <body>
        {/* Ambient background orbs */}
        <div className="bg-orb bg-orb-1" aria-hidden="true" />
        <div className="bg-orb bg-orb-2" aria-hidden="true" />
        <div className="bg-orb bg-orb-3" aria-hidden="true" />
        <div style={{ position: "relative", zIndex: 1 }}>
          {children}
        </div>
      </body>
    </html>
  );
}
