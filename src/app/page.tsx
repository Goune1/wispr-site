import { Faq, FAQ_ITEMS } from '@/components/faq'
import { NewsletterForm } from '@/components/newsletter-form'
import { Pricing } from '@/components/pricing'
import { Features, FinalCta, Hero, HowItWorks, Privacy, Problem, SectionHeading } from '@/components/sections'
import { DOWNLOAD_MAC_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site'

// Données structurées pour les moteurs de recherche (FAQ + application).
// Pas de note ni de nombre d'avis : on n'en a pas encore.
const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'macOS (Apple Silicon), Windows',
    downloadUrl: `${SITE_URL}${DOWNLOAD_MAC_URL}`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.text }
    }))
  }
]

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Hero />
      <Problem />
      <HowItWorks />
      <Features />
      <Privacy />

      {/* TODO: preuve sociale. N'ajouter ici que de vrais témoignages, avec l'accord écrit des étudiants
          (pas de faux avis, de chiffres d'utilisateurs inventés ni de logos d'université). */}

      <section id="tarifs" className="border-y border-line bg-bg-soft">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionHeading eyebrow="Tarifs" title="Commence gratuitement. Passe à la suite quand tu en as besoin." center>
            Pas de carte bancaire pour essayer.
          </SectionHeading>
          <div className="mt-10"><Pricing /></div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeading eyebrow="FAQ" title="Les questions qu’on nous pose." center />
        <div className="mt-10"><Faq /></div>
      </section>

      <FinalCta newsletter={<NewsletterForm />} />
    </>
  )
}
