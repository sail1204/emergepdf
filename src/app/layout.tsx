import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";

import { appMetadata } from "@/core/config/app-metadata";
import { TopNav } from "./_components/TopNav";
import { WakeProcessor } from "./_components/WakeProcessor";
import "@/styles/globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

type RootLayoutProps = {
  children: ReactNode;
};

export const metadata = appMetadata;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <body>
        <TopNav />
        <WakeProcessor />
        {children}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-ZRWYXKNWKP" strategy="afterInteractive" />
        <Script id="gtag-init" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-ZRWYXKNWKP');
        `}</Script>
      </body>
    </html>
  );
}
