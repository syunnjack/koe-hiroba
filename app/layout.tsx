import type { Metadata } from "next"
import Script from "next/script"
import "./globals.css"
import { campaign } from "./data/campaign"
import signatureData from "./data/signatures-cache.json"

const siteUrl = "https://syunnjack.github.io/koe-hiroba"
const googleAnalyticsId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()
const googleSiteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim()

const title = `${campaign.title}｜${signatureData.count.toLocaleString("ja-JP")}人が賛同`
const description = campaign.summary

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "こえひろば",
    locale: "ja_JP",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
  icons: { icon: "/favicon.svg" },
  verification: googleSiteVerification ? { google: googleSiteVerification } : undefined,
}

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: campaign.organizerName,
  url: siteUrl,
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "こえひろば",
  url: siteUrl,
  description: "地域の困りごとに賛同・署名を集めるキャンペーンサイトです。",
  inLanguage: "ja",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
        {children}
        {googleAnalyticsId ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${googleAnalyticsId}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  )
}
