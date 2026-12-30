import Link from 'next/link'
import { PlaneTakeoff, Mail, Phone, MessageCircle, MapPin } from 'lucide-react'
import { site, footerNav } from '@/lib/site'
import { SocialLinks } from '@/components/social-links'
import { SnowBuildup } from '@/components/snow-buildup'

export function SiteFooter({ phone = true, internalOnly = false }: { phone?: boolean; internalOnly?: boolean }) {
  return (
    <footer className="relative bg-primary text-primary-foreground">
      <SnowBuildup className="snow-buildup-edge" />
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-lg bg-gold text-gold-foreground">
              <PlaneTakeoff className="size-5" aria-hidden="true" />
            </span>
            <span className="font-serif text-lg font-semibold">
              Skopje Airport <span className="text-gold">Taxi</span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/75">
            Reliable private airport transfers and day tours across Macedonia. Fixed prices,
            professional drivers and 24/7 availability — your comfortable ride starts the moment you
            land.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-primary-foreground/75">
            <MapPin className="size-4 text-gold" aria-hidden="true" />
            Skopje International Airport (SKP), North Macedonia
          </p>
          {!internalOnly && (
            <>
              <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-gold">Follow us</h3>
              <SocialLinks tone="dark" className="mt-3" />
            </>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gold">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {footerNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-primary-foreground/75 transition hover:text-primary-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/uber-skopje" className="text-primary-foreground/75 transition hover:text-primary-foreground">
                Uber &amp; Bolt in Skopje?
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gold">Contact & Booking</h3>
          <ul className="mt-4 text-sm text-primary-foreground/75 [&>li+li]:mt-2.5 [&_a]:transition [&_a:hover]:text-primary-foreground">
            {internalOnly ? (
              <>
                <li><Link href="/book">Book a taxi</Link></li>
                <li><Link href="/contact">Contact our team</Link></li>
              </>
            ) : (
              <>
                {phone && (
                  <li>
                    <a href={site.phoneHref} className="inline-flex items-center gap-2">
                      <Phone className="size-4" aria-hidden="true" /> {site.phoneDisplay}
                    </a>
                  </li>
                )}
                <li>
                  <a href={site.whatsapp} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
                    <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp / Viber
                  </a>
                </li>
                <li>
                  <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2">
                    <Mail className="size-4" aria-hidden="true" /> {site.email}
                  </a>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-primary-foreground/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Skopje Airport Taxi. All rights reserved.</p>
          <p>Available 24/7 · Fixed prices · Licensed drivers</p>
        </div>
      </div>
    </footer>
  )
}
