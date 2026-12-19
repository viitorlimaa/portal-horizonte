import type { Metadata, Viewport } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Footer, Header } from "@/components/portal";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif-family",
});

export const metadata: Metadata = {
  title: {
    default: "Horizonte — Cultura, entretenimento e gastronomia",
    template: "%s | Horizonte",
  },
  description:
    "Histórias que aproximam. Cultura, entretenimento, gastronomia e boas conversas em um só lugar.",
  applicationName: "Horizonte",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Horizonte",
    title: "Horizonte",
    description: "Cultura, entretenimento e gastronomia.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f1ec",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${inter.variable} ${sourceSerif.variable}`}>
        <div className="site-wrap">
          <Header />
          {children}
          <Footer />
        </div>
        <Analytics />
      </body>
    </html>
  );
}
