import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";

import { appMetadata } from "@/core/config/app-metadata";
import { TopNav } from "./_components/TopNav";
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
        {children}
      </body>
    </html>
  );
}
