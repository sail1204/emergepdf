# SEO Implementation Plan

## 1. Confirm SEO goals and target pages
- Define primary keywords per page: home, `compress-pdf`, `merge-pdf`, `split-pdf`, `pdf-to-word`, `edit-pdf`.
- Decide conversion priority (which tool pages matter most for traffic).

## 2. Establish metadata standards first
- Create one shared metadata pattern for all pages: title format, description length, canonical format, OG/Twitter defaults.
- Add `metadataBase` and title template in `/Users/sailendrakumar/VsCodeProjects/SlimPDF/src/core/config/app-metadata.ts`.

## 3. Add route-level metadata to every tool page
- Implement `export const metadata` in:
  - `/Users/sailendrakumar/VsCodeProjects/SlimPDF/src/app/(tools)/compress-pdf/page.tsx`
  - `/Users/sailendrakumar/VsCodeProjects/SlimPDF/src/app/(tools)/merge-pdf/page.tsx`
  - `/Users/sailendrakumar/VsCodeProjects/SlimPDF/src/app/(tools)/pdf-to-word/page.tsx`
  - `/Users/sailendrakumar/VsCodeProjects/SlimPDF/src/app/(tools)/edit-pdf/page.tsx`
- Keep `split-pdf` metadata aligned with the same format.

## 4. Add technical indexing files
- Add App Router metadata routes for:
  - `robots.txt`
  - `sitemap.xml`
- Ensure all canonical tool URLs are included in sitemap.
- Set robots policy to allow public pages and disallow internal API paths.

## 5. Fix crawl errors and legal page gaps
- Create real `/privacy` and `/terms` pages to resolve existing footer links from `/Users/sailendrakumar/VsCodeProjects/SlimPDF/src/app/page.tsx`.
- Add unique metadata to both pages.
- Verify these pages are included in sitemap.

## 6. Add social sharing assets and metadata support
- Provide `openGraph` + `twitter` metadata defaults globally and page-specific overrides where needed.
- Add social preview image assets and connect them in metadata.
- Add favicon/app icon files and app manifest route.

## 7. Improve on-page SEO content depth per tool page
- Add static, crawlable sections under each tool UI:
  - “How it works”
  - “When to use this tool”
  - “FAQ”
- Keep text unique per page and keyword-aligned without stuffing.

## 8. Add structured data (JSON-LD)
- Global: `Organization` and `WebSite`.
- Per tool page: `SoftwareApplication` or `WebPage` + `FAQPage` (if FAQ added).
- Validate JSON-LD with schema tools after implementation.

## 9. Strengthen internal linking
- Add visible links to core tools in top navigation and/or footer.
- Ensure home page links use descriptive anchor text.
- Add contextual cross-links between related tools (e.g., split <-> merge).

## 10. Validate technical SEO behavior in production build
- Run build and manually verify:
  - Correct `<title>`, canonical, OG/Twitter tags per route.
  - `robots.txt` and `sitemap.xml` accessible.
  - No 404 for privacy/terms.
- Check rendered HTML includes meaningful static content for crawlers.

## 11. Run SEO QA checklist before launch
- Confirm each page has unique title + description.
- Confirm no duplicate canonicals.
- Confirm sitemap includes only indexable pages.
- Confirm noindex is not accidentally applied.
- Confirm social previews render as expected.

## 12. Post-launch monitoring (first 2 to 4 weeks)
- Submit sitemap in Google Search Console.
- Monitor index coverage, crawl stats, and page impressions.
- Iterate titles/descriptions based on CTR and ranking signals.
