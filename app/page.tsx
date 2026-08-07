import { campaign } from "./data/campaign"
import signatureData from "./data/signatures-cache.json"
import SignatureBoard from "./components/SignatureBoard"
import ShareButtons from "./components/ShareButtons"

const siteUrl = "https://syunnjack.github.io/koe-hiroba"

export default function CampaignPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: campaign.faq.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  }
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: campaign.title,
    description: campaign.summary,
    url: siteUrl,
    inLanguage: "ja",
    dateModified: campaign.updatedAt,
    about: campaign.recipient,
  }

  return (
    <main className="campaign-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <header className="site-header">
        <span className="brand">こえひろば</span>
      </header>

      <section className="campaign-hero">
        <p className="eyebrow">{campaign.recipient} への署名</p>
        <h1>{campaign.title}</h1>
        <p className="lead">{campaign.summary}</p>
        <p className="organizer">呼びかけ人: {campaign.organizerName}</p>
        <a className="button primary" href="#sign">今すぐ署名する →</a>
      </section>

      <section id="sign" className="campaign-section">
        <SignatureBoard
          goal={campaign.goal}
          initialCount={signatureData.count}
          initialSignatures={signatureData.recent}
        />
      </section>

      <section className="campaign-section">
        <h2>この署名について</h2>
        {campaign.story.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <section className="campaign-section">
        <h2>求めていること</h2>
        <ul className="asks-list">
          {campaign.asks.map((ask) => (
            <li key={ask}>{ask}</li>
          ))}
        </ul>
      </section>

      <section className="campaign-section">
        <h2>広めて力にする</h2>
        <p>賛同いただける方は、周りの方にもぜひ共有してください。</p>
        <ShareButtons url={siteUrl} title={campaign.title} />
      </section>

      <section className="campaign-section" aria-labelledby="faq-heading">
        <h2 id="faq-heading">よくある質問</h2>
        <div className="faq-list">
          {campaign.faq.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <p>最終更新: {campaign.updatedAt}</p>
        <p>「こえひろば」は個人が運営する署名キャンペーンサイトです。</p>
      </footer>
    </main>
  )
}
