import type { Metadata } from "next";
import { Barlow_Condensed, Instrument_Sans } from "next/font/google";
import "./globals.css";

const display = Barlow_Condensed({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://zeytinburnubuzakademi.com"),
  title: {
    default: "Zeytinburnu Buz Akademi",
    template: "%s | Zeytinburnu Buz Akademi",
  },
  description:
    "Zeytinburnu Buz Akademi icin yeni cift dilli, Supabase destekli kamuya acik web deneyimi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className={`${display.variable} ${body.variable} min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
