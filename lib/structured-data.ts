import { site } from '@/lib/site'
import { socialUrls } from '@/components/social-links'

const BUSINESS_ID = `${site.url}/#business`
const WEBSITE_ID = `${site.url}/#website`

/**
 * The business as other pages refer to it (provider of a transfer, author of a guide).
 * The shared @id tells search engines it is the same entity described in full on the home page.
 */
export const businessRef = {
  '@type': 'LocalBusiness',
  '@id': BUSINESS_ID,
  name: site.name,
  url: site.url,
  telephone: site.phoneHref.replace('tel:', ''),
}

export const businessEntity = {
  ...businessRef,
  alternateName: 'Skopje Taxi Airport',
  email: site.email,
  image: [`${site.url}/og-image-1200x630.png`, `${site.url}/og-image.png`],
  priceRange: '€€',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Skopje',
    addressCountry: 'MK',
  },
  areaServed: ['Skopje', 'Skopje International Airport', 'Ohrid', 'Pristina', 'Thessaloniki', 'Mavrovo', 'Bansko', 'Kopaonik'],
  openingHours: 'Mo-Su 00:00-23:59',
  sameAs: socialUrls,
}

/** Gives search results the site name ("Skopje Airport Taxi") instead of the bare domain. */
export const websiteEntity = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: site.url,
  name: site.name,
  alternateName: 'Skopje Taxi Airport',
  inLanguage: 'en',
  publisher: { '@id': BUSINESS_ID },
}
