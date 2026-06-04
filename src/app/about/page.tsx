import type { Metadata } from "next";
import Link from "next/link";

import styles from "../legal.module.css";

export const metadata: Metadata = {
  title: "About — EmergePDF",
  description:
    "EmergePDF is a free, privacy-first PDF toolkit. Five tools, no account, no watermarks. Files are never stored.",
  alternates: { canonical: "https://emergepdf.com/about" },
};

export default function AboutPage() {
  return (
    <main>
      <div className={styles.page}>
        <h1 className={styles.heading}>About EmergePDF</h1>

        <div className={styles.section}>
          <div className={styles.body}>
            <p>
              EmergePDF is a free online PDF toolkit built for people who need to get something done quickly — split a document before sharing it, combine files, shrink an attachment, convert a PDF to Word, or fill in a form without printing it.
            </p>
            <p>
              There are no accounts, no subscriptions, and no watermarks. The tools are free because they should be.
            </p>
          </div>
        </div>

        <hr className={styles.divider} />

        <div className={styles.section}>
          <p className={styles.sectionTitle}>The tools</p>
          <div className={styles.body}>
            <ul>
              <li><strong><Link href="/split-pdf">Split PDF</Link></strong> — separate pages or extract a custom range</li>
              <li><strong><Link href="/merge-pdf">Merge PDF</Link></strong> — combine multiple files into one</li>
              <li><strong><Link href="/compress-pdf">Compress PDF</Link></strong> — reduce file size with three compression levels</li>
              <li><strong><Link href="/pdf-to-word">PDF to Word</Link></strong> — convert to an editable .docx file</li>
              <li><strong><Link href="/edit-pdf">Fill PDF</Link></strong> — add text, signatures, tick marks, and whiteout in-browser</li>
            </ul>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Privacy</p>
          <div className={styles.body}>
            <p>
              Files are never stored. For server-side tools (Split, Merge, Compress, PDF to Word), files are processed and deleted immediately after your download is ready. Fill PDF runs entirely in your browser — nothing is uploaded at all.
            </p>
            <p>
              All connections to EmergePDF are encrypted over HTTPS. We don't sell data, run ads, or share file content with anyone.
            </p>
            <p>
              Full details: <Link href="/privacy">Privacy Policy</Link>
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Security</p>
          <div className={styles.body}>
            <ul>
              <li>HTTPS enforced on all pages and API endpoints</li>
              <li>Files processed in memory — not written to permanent disk storage</li>
              <li>No third-party ad networks or tracking pixels</li>
              <li>Security headers: X-Frame-Options, X-Content-Type-Options, Referrer-Policy</li>
              <li>Infrastructure hosted on Vercel — SOC 2 Type 2 compliant</li>
            </ul>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Contact</p>
          <div className={styles.body}>
            <p>
              Questions, feedback, or issues — email <a href="mailto:hello@emergepdf.com">hello@emergepdf.com</a>.
            </p>
          </div>
        </div>

        <hr className={styles.divider} />

        <div className={styles.body}>
          <p>
            <Link href="/">Back to EmergePDF</Link> · <Link href="/privacy">Privacy Policy</Link> · <Link href="/terms">Terms of Service</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
