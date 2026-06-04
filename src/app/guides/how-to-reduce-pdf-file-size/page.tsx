import type { Metadata } from "next";
import Link from "next/link";

import styles from "../guides.module.css";

export const metadata: Metadata = {
  title: "How to Reduce PDF File Size — Free, No Signup",
  description:
    "Three ways to reduce PDF file size: compress images, remove metadata, or re-export. The quickest method is a free online compressor — takes about 10 seconds.",
  alternates: { canonical: "https://emergepdf.com/guides/how-to-reduce-pdf-file-size" },
  openGraph: {
    title: "How to Reduce PDF File Size",
    description: "Three ways to make a PDF smaller. The quickest takes 10 seconds and needs no software.",
    url: "https://emergepdf.com/guides/how-to-reduce-pdf-file-size",
  },
};

const faqs = [
  {
    q: "How much can you compress a PDF?",
    a: "It depends on the content. Image-heavy PDFs often shrink 60–80% at highest compression. Text-only PDFs typically see 20–30% reduction since there's less image data to work with.",
  },
  {
    q: "Does compressing a PDF reduce quality?",
    a: "Only image quality is affected. Text, links, and form fields stay identical. At low compression, the visual difference is barely noticeable. At highest compression, images lose some sharpness.",
  },
  {
    q: "Why is my PDF so large?",
    a: "Most oversized PDFs contain high-resolution images that were embedded at print quality (300+ dpi). Screen-resolution images (72–150 dpi) look fine on screen and take up much less space.",
  },
  {
    q: "Can I reduce the size of a scanned PDF?",
    a: "Yes. Scanned PDFs are often the largest because each page is stored as a full image. Compression resamples those images significantly — a 20MB scanned document can often get down to 2–3MB.",
  },
  {
    q: "Will compressed PDF work with all PDF readers?",
    a: "Yes. Compression doesn't change the PDF format — it just reduces image resolution and removes unnecessary metadata. The file opens normally in Adobe Acrobat, Preview, browser viewers, and mobile apps.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "How to Reduce PDF File Size",
    description: "Three ways to reduce PDF file size: compress images, remove metadata, or re-export.",
    url: "https://emergepdf.com/guides/how-to-reduce-pdf-file-size",
    author: { "@type": "Organization", name: "EmergePDF" },
    publisher: { "@type": "Organization", name: "EmergePDF", url: "https://emergepdf.com" },
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to reduce PDF file size online",
    step: [
      { "@type": "HowToStep", text: "Go to emergepdf.com/compress-pdf." },
      { "@type": "HowToStep", text: "Upload your PDF by dragging it in or clicking to browse." },
      { "@type": "HowToStep", text: "Choose a compression level: Highest for smallest file, Low to preserve quality." },
      { "@type": "HowToStep", text: "Click Compress and download the smaller PDF." },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://emergepdf.com" },
      { "@type": "ListItem", position: 2, name: "Guides", item: "https://emergepdf.com/guides" },
      { "@type": "ListItem", position: 3, name: "How to reduce PDF file size", item: "https://emergepdf.com/guides/how-to-reduce-pdf-file-size" },
    ],
  },
];

export default function HowToReducePdfFileSizePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        <div className={styles.page}>
          <nav className={styles.breadcrumb}>
            <Link href="/">EmergePDF</Link>
            <span>›</span>
            <Link href="/guides">Guides</Link>
            <span>›</span>
            <span>Reduce PDF file size</span>
          </nav>

          <h1 className={styles.heading}>How to reduce PDF file size</h1>
          <p className={styles.meta}>5 min read</p>

          <p className={styles.intro} data-speakable="intro">
            PDF files get large mostly because of embedded images — each page of a scanned document or a photo-heavy report can be several MB on its own. Reducing file size means resampling those images to a lower resolution. Text, links, and form fields aren't affected. For most PDFs, the quickest approach is an online compressor that handles everything automatically.
          </p>

          <Link href="/compress-pdf" className={styles.cta}>
            Compress a PDF free →
          </Link>

          <p className={styles.sectionTitle}>How to do it online (fastest method)</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>1</span>
              <p className={styles.stepBody}><strong>Upload your PDF</strong> at <Link href="/compress-pdf">emergepdf.com/compress-pdf</Link>. Drag it in or click to browse.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>2</span>
              <p className={styles.stepBody}><strong>Choose a compression level.</strong> Highest gives the smallest file but reduces image sharpness. Low keeps quality close to the original but saves less space. Medium is a reasonable middle ground for most use cases.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>3</span>
              <p className={styles.stepBody}><strong>Download.</strong> The tool shows you the size reduction before you download, so you can re-run at a different level if needed.</p>
            </li>
          </ol>

          <hr className={styles.divider} />

          <p className={styles.sectionTitle}>Other methods</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>A</span>
              <p className={styles.stepBody}><strong>Re-export from the source.</strong> If you have the original Word doc or design file, export it as PDF again with lower image quality settings. This often produces the smallest file size.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>B</span>
              <p className={styles.stepBody}><strong>Use macOS Preview.</strong> Open the PDF in Preview → File → Export as PDF → Quartz Filter → "Reduce File Size." Works without any software installation but gives less control over quality.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>C</span>
              <p className={styles.stepBody}><strong>Adobe Acrobat Pro.</strong> File → Save as Other → Reduced Size PDF or use the PDF Optimizer for granular control. Requires a paid subscription.</p>
            </li>
          </ol>

          <hr className={styles.divider} />

          <p className={styles.sectionTitle}>Common questions</p>
          <dl className={styles.faqList}>
            {faqs.map((faq) => (
              <div key={faq.q} className={styles.faqItem}>
                <dt>{faq.q}</dt>
                <dd data-speakable="answer">{faq.a}</dd>
              </div>
            ))}
          </dl>

          <div className={styles.relatedSection}>
            <p className={styles.sectionTitle}>Related tools</p>
            <nav className={styles.relatedGrid}>
              <Link href="/compress-pdf" className={styles.relatedLink}>Compress PDF</Link>
              <Link href="/split-pdf" className={styles.relatedLink}>Split PDF</Link>
              <Link href="/merge-pdf" className={styles.relatedLink}>Merge PDF</Link>
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
