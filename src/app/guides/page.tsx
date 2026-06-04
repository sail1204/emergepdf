import type { Metadata } from "next";
import Link from "next/link";

import styles from "./guides.module.css";

export const metadata: Metadata = {
  title: "PDF Guides — How-to Articles for Common PDF Tasks",
  description:
    "Step-by-step guides for common PDF tasks: compress, sign, convert to Word, split pages. Free tools included.",
  alternates: { canonical: "https://emergepdf.com/guides" },
};

const guides = [
  {
    href: "/guides/how-to-reduce-pdf-file-size",
    title: "How to reduce PDF file size",
    desc: "Three methods — online compressor, re-export from source, or macOS Preview. The online method takes about 10 seconds.",
    readTime: "5 min",
  },
  {
    href: "/guides/how-to-sign-a-pdf-free",
    title: "How to sign a PDF for free",
    desc: "Draw your signature in the browser, place it on the page, download. No app, no account, no upload.",
    readTime: "3 min",
  },
  {
    href: "/guides/how-to-convert-pdf-to-word",
    title: "How to convert PDF to Word",
    desc: "Convert a PDF to editable .docx with layout preserved. Works on text-based PDFs — not scanned documents.",
    readTime: "4 min",
  },
  {
    href: "/guides/how-to-split-a-pdf",
    title: "How to split a PDF",
    desc: "Extract specific pages or split into individual files. Quality is unchanged — splitting doesn't re-render anything.",
    readTime: "3 min",
  },
  {
    href: "/guides/free-pdf-compressor",
    title: "Free PDF compressor — no signup, no watermark",
    desc: "Compress a PDF for free with no account, no watermark, and no catches. Choose Low, Medium, or Highest compression and download in seconds.",
    readTime: "3 min",
  },
  {
    href: "/guides/merge-pdf-free",
    title: "Merge PDF free — combine files online",
    desc: "Merge any number of PDF files for free. Drag to reorder, combine, and download. No account, no watermark, no file count limit.",
    readTime: "3 min",
  },
  {
    href: "/guides/free-pdf-editor-online",
    title: "Free PDF editor online — fill, sign and annotate",
    desc: "Add text, draw a signature, whiteout content, and place tick marks — all free in your browser. No signup, nothing uploaded.",
    readTime: "4 min",
  },
];

export default function GuidesPage() {
  return (
    <main>
      <div className={styles.page}>
        <nav className={styles.breadcrumb}>
          <Link href="/">EmergePDF</Link>
          <span>›</span>
          <span>Guides</span>
        </nav>

        <h1 className={styles.heading}>PDF guides</h1>
        <p className={styles.intro}>
          Step-by-step instructions for the most common PDF tasks — with free tools built in.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1px", borderTop: "1px solid var(--color-border-default)" }}>
          {guides.map((guide) => (
            <Link
              key={guide.href}
              href={guide.href}
              style={{
                display: "block",
                padding: "20px 0",
                borderBottom: "1px solid var(--color-border-default)",
                textDecoration: "none",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px", marginBottom: "6px" }}>
                <span style={{ fontSize: "var(--text-base)", fontWeight: "var(--weight-bold)", color: "var(--color-text-primary)" }}>
                  {guide.title}
                </span>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", flexShrink: 0 }}>
                  {guide.readTime}
                </span>
              </div>
              <span style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", lineHeight: "1.6" }}>
                {guide.desc}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
