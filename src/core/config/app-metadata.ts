import type { Metadata } from "next";

export const appMetadata: Metadata = {
  metadataBase: new URL("https://emergepdf.com"),
  title: {
    default: "EmergePDF — Free PDF Tools Online",
    template: "%s | EmergePDF",
  },
  description:
    "Free online PDF tools — split, merge, compress, convert to Word, and fill PDFs. No signup, no watermarks. Files processed privately.",
  openGraph: {
    siteName: "EmergePDF",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};
