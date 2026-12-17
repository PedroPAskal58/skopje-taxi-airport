import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { TourDetail } from '@/components/tour-detail'
import { JsonLd } from '@/components/json-ld'
import { getPostsForTour, postPath } from '@/lib/blog'
import { site, tourList, tours, type TourSlug } from '@/lib/site'
import { breadcrumbList, fitDescription, fitTitle, pageMetadata } from '@/lib/seo'
import { businessRef } from '@/lib/structured-data'

function getTour(slug: string) {
  return slug in tours ? tours[slug as TourSlug] : undefined
}

export function generateStaticParams() {
  return tourList.map((tour) => ({ slug: tour.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const tour = getTour(slug)
  if (!tour) return {}
  return pageMetadata({
    title:
      tour.metaTitle ??
      fitTitle(
        `${tour.title} | Private Tour from Skopje`,
        tour.title.includes('Skopje') ? tour.title : `${tour.title} | Skopje Tour`,
        tour.title,
      ),
    description: fitDescription(
      tour.metaDescription ?? tour.description,
      `€${tour.price} per car, ${tour.pax.toLowerCase()}.`,
    ),
    path: `/tours/${tour.slug}`,
    image: { url: tour.image, alt: tour.alt },
  })
}

function tourJsonLd(tour: NonNullable<ReturnType<typeof getTour>>) {
  const path = `/tours/${tour.slug}`
  const url = `${site.url}${path}`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbList({ name: 'Tours', path: '/tours' }, { name: tour.title, path }),
      {
        '@type': 'TouristTrip',
        name: tour.title,
        description: tour.description,
        image: `${site.url}${tour.image}`,
        url,
        touristType: 'Private tour',
        itinerary: {
          '@type': 'ItemList',
          itemListElement: tour.itinerary.map((stop, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: stop.title,
          })),
        },
        offers: {
          '@type': 'Offer',
          price: tour.price,
          priceCurrency: 'EUR',
          availability: 'https://schema.org/InStock',
          url,
        },
        provider: businessRef,
      },
    ],
  }
}

export default async function TourPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const tour = getTour(slug)
  if (!tour) notFound()

  const posts = await getPostsForTour(tour.slug)
  const stories = posts.map((post) => ({ title: post.title, href: postPath(post) }))

  return (
    <>
      <SiteHeader />
      <main>
        <JsonLd data={tourJsonLd(tour)} />
        <TourDetail tour={tour} stories={stories} />
      </main>
      <SiteFooter />
    </>
  )
}
