import type { Metadata } from "next";
import Link from "next/link";

import styles from "../legal.module.css";

export const metadata: Metadata = {
  title: "Terms of Service — EmergePDF",
  description: "Terms of Service for EmergePDF. Free PDF tools, no warranties, files deleted immediately.",
  alternates: { canonical: "https://emergepdf.com/terms" },
};

export default function TermsPage() {
  return (
    <main>
      <div className={styles.page}>
        <h1 className={styles.heading}>Terms of Service</h1>
        <p className={styles.updated}>Last updated: May 2026</p>

        <div className={styles.section}>
          <div className={styles.body}>
            <p>
              By using EmergePDF, you agree to these terms. They're written to be readable — not to hide anything.
            </p>
          </div>
        </div>

        <hr className={styles.divider} />

        <div className={styles.section}>
          <p className={styles.sectionTitle}>What EmergePDF is</p>
          <div className={styles.body}>
            <p>
              EmergePDF is a free online toolkit for processing PDF files — splitting, merging, compressing, converting to Word, and filling or signing. It's provided free of charge, with no uptime guarantees.
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Acceptable use</p>
          <div className={styles.body}>
            <p>You can use EmergePDF for any lawful purpose. You agree not to:</p>
            <ul>
              <li>Upload files you don't have the right to process</li>
              <li>Use the service to handle content that's illegal in your jurisdiction</li>
              <li>Attempt to disrupt, overload, or reverse-engineer the service</li>
              <li>Use automated tools to send bulk requests in a way that degrades the service for others</li>
            </ul>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Your files</p>
          <div className={styles.body}>
            <p>
              You own your files. We don't claim any rights to them. Files are deleted immediately after processing — or in the case of Fill PDF, never leave your browser at all.
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>No warranties</p>
          <div className={styles.body}>
            <p>
              EmergePDF is provided "as is." We make no guarantees about uptime, the accuracy of file conversions, or that the service will be available at any given time. If you're processing something important, keep your original file.
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Limitation of liability</p>
          <div className={styles.body}>
            <p>
              To the extent permitted by applicable law, EmergePDF's total liability for any claim arising from your use of the service is limited to the amount you paid — which is zero.
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Changes</p>
          <div className={styles.body}>
            <p>
              We may update these terms from time to time. The date at the top reflects the most recent change. Continued use of the service after a change means you accept the updated terms.
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Contact</p>
          <div className={styles.body}>
            <p>
              Questions? Email <a href="mailto:hello@emergepdf.com">hello@emergepdf.com</a>.
            </p>
          </div>
        </div>

        <hr className={styles.divider} />

        <div className={styles.body}>
          <p>
            <Link href="/">Back to EmergePDF</Link> · <Link href="/privacy">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
