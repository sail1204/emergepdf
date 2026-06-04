import type { Metadata } from "next";
import Link from "next/link";

import styles from "../legal.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy — EmergePDF",
  description: "How EmergePDF handles your files and data. No accounts, no file storage, no ads.",
  alternates: { canonical: "https://emergepdf.com/privacy" },
};

export default function PrivacyPage() {
  return (
    <main>
      <div className={styles.page}>
        <h1 className={styles.heading}>Privacy Policy</h1>
        <p className={styles.updated}>Last updated: May 2026</p>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>The short version</p>
          <div className={styles.body}>
            <p>
              We don't have accounts, so we don't collect personal information. Your files are either processed entirely in your browser (Fill PDF) or processed on our servers and deleted immediately (Split, Merge, Compress, PDF to Word). We use Google Analytics to understand how the site is used — that's it.
            </p>
          </div>
        </div>

        <hr className={styles.divider} />

        <div className={styles.section}>
          <p className={styles.sectionTitle}>What we collect</p>
          <div className={styles.body}>
            <p>
              <strong>No accounts.</strong> EmergePDF has no login system, so we don't collect names, email addresses, or passwords.
            </p>
            <p>
              <strong>Analytics.</strong> We use Google Analytics (GA4) to understand how the site is used — which tools are popular, rough geographic distribution, and session length. This data is aggregated and doesn't identify individual users. You can opt out using a browser extension like uBlock Origin or the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">Google Analytics opt-out add-on</a>.
            </p>
            <p>
              <strong>No ad tracking.</strong> We don't use cookies for advertising and don't share data with ad networks.
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>What happens to your files</p>
          <div className={styles.body}>
            <p>
              <strong>Fill PDF</strong> (sign, annotate, whiteout): runs entirely in your browser. Your file never leaves your device. We have no access to it at any point.
            </p>
            <p>
              <strong>Split, Merge, Compress, PDF to Word</strong>: files are uploaded to our servers for processing, then deleted immediately after your download is ready. No human reads your documents. Files are not backed up, logged, or retained.
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Security</p>
          <div className={styles.body}>
            <p>
              <strong>HTTPS.</strong> All connections to EmergePDF are encrypted in transit using HTTPS. Unencrypted HTTP connections are automatically redirected.
            </p>
            <p>
              <strong>File handling.</strong> Files processed by server-side tools (Split, Merge, Compress, PDF to Word) are handled in memory and deleted immediately after processing completes. They are not written to permanent disk storage, backed up, or logged.
            </p>
            <p>
              <strong>Security headers.</strong> EmergePDF sets X-Frame-Options, X-Content-Type-Options, and Referrer-Policy headers on all responses to protect against common web vulnerabilities.
            </p>
            <p>
              <strong>Infrastructure.</strong> The site is hosted on Vercel, which is SOC 2 Type 2 compliant. See <a href="https://vercel.com/security" target="_blank" rel="noopener noreferrer">Vercel's security page</a> for details.
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Third-party services</p>
          <div className={styles.body}>
            <ul>
              <li><strong>Google Analytics</strong> — anonymous usage analytics. Governed by <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google's privacy policy</a>.</li>
              <li><strong>Vercel</strong> — hosting and infrastructure. Files processed on our servers pass through Vercel's infrastructure. See <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Vercel's privacy policy</a>.</li>
            </ul>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Changes</p>
          <div className={styles.body}>
            <p>
              If we update this policy, we'll change the date at the top. We won't notify you by email because we don't have your email address.
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Contact</p>
          <div className={styles.body}>
            <p>
              Questions about privacy? Email <a href="mailto:hello@emergepdf.com">hello@emergepdf.com</a>.
            </p>
          </div>
        </div>

        <hr className={styles.divider} />

        <div className={styles.body}>
          <p>
            <Link href="/">Back to EmergePDF</Link> · <Link href="/terms">Terms of Service</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
