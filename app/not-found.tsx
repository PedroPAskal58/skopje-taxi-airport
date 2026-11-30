import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'

export const metadata: Metadata = {
  title: 'Page not found | Skopje Airport Taxi',
  description: 'This page does not exist. Find Skopje Airport transfers, prices and private day tours from the homepage.',
}

const links = [
  { href: '/transfers', label: 'Transfers' },
  { href: '/prices', label: 'Prices' },
  { href: '/tours', label: 'Day tours' },
  { href: '/guides', label: 'Travel guides' },
  { href: '/contact', label: 'Contact' },
]

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-background">
          <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
            <p className="text-sm font-semibold uppercase tracking-wide text-gold">Error 404</p>
            <h1 className="mt-2 text-balance font-serif text-3xl font-semibold text-foreground md:text-5xl">
              We can&apos;t find that page
            </h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
              The link may be out of date, or the address may be mistyped. You can start again from the
              homepage or go straight to booking.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex items-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Go to the homepage
              </Link>
              <Link
                href="/book"
                className="inline-flex items-center rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                Book a ride
              </Link>
            </div>

            <h2 className="mt-14 font-serif text-2xl font-semibold text-foreground">Popular pages</h2>
            <ul className="mt-6 divide-y divide-border rounded-2xl border border-border bg-card">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block px-5 py-4 text-sm font-medium text-foreground transition hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
