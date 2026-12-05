import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'

type FaqItem = { q: string; a: string; link?: { href: string; label: string } }

export const faqs: FaqItem[] = [
  {
    q: 'How do I book a transfer?',
    a: 'Just message us on WhatsApp, Viber, or call — send your flight number, arrival time, number of passengers and destination. We confirm your booking and fixed price right away.',
  },
  {
    q: 'Is there Uber or Bolt in Skopje?',
    a: 'No — Uber and Bolt do not operate in Skopje or North Macedonia. Instead, book a private transfer with us on WhatsApp, Viber or by phone and get a fixed price upfront, with your driver waiting when you land.',
  },
  {
    q: 'Where will the driver meet me at Skopje Airport?',
    a: 'Your driver waits in the arrivals hall holding a name sign. We track your flight, so even if it is early or delayed, your driver will be there when you land.',
  },
  {
    q: 'Are your prices fixed?',
    a: 'Yes. You get a fixed price confirmed at booking — no meters, no surprises, and no extra charges for luggage, night rides or flight delays.',
    link: { href: '/prices', label: 'See the full price list' },
  },
  {
    q: 'What payment methods do you accept?',
    a: 'You can pay the driver in cash in Euros (€), British Pounds (£) or US Dollars ($), or in crypto — whichever is easiest for you. We do not accept card payments.',
    link: { href: '/prices', label: 'Prices and how to pay' },
  },
  {
    q: 'Do I need local currency (Macedonian denars)?',
    a: 'No. You can pay for your ride in Euros, British Pounds or US Dollars in cash, so there is no need to exchange money at the airport before you meet your driver.',
  },
  {
    q: 'What happens if my flight is delayed?',
    a: 'Nothing changes for you. We track your flight in real time and adjust the pickup to your actual landing time, at no extra cost.',
  },
  {
    q: 'How far in advance should I book?',
    a: 'We recommend booking as soon as you know your travel details, especially for early-morning, late-night or holiday arrivals. Last-minute requests are often possible — just message us and we will check availability.',
  },
  {
    q: 'Are you available at night and on holidays?',
    a: 'Yes. We operate 24/7, every day of the year, including late-night and early-morning flights.',
  },
  {
    q: 'Do you offer child seats?',
    a: 'Yes, child and baby seats are available free of charge — just let us know your child’s age when you book.',
    link: { href: '/skopje-airport-taxi-child-seat', label: 'Booking a taxi with a child seat' },
  },
  {
    q: 'How much luggage can I bring?',
    a: 'Standard suitcases and carry-ons are always included. If you are travelling with a lot of luggage, skis, a bike or other large items, tell us when booking and we will send a vehicle with enough space.',
  },
  {
    q: 'What vehicles do you use?',
    a: 'Clean, comfortable, air-conditioned cars: a Ford Mondeo sedan and a Kia Sportage SUV, each for up to 4 passengers and 3 large bags. A passenger van for up to 6 passengers is coming soon. If you are more than 4 people, message us before you book.',
    link: { href: '/fleet', label: 'See the fleet' },
  },
  {
    q: 'Do your drivers speak English?',
    a: 'Yes. All of our drivers are professional and speak English, so communication is easy from pickup to drop-off.',
  },
  {
    q: 'Can you drive to destinations outside Skopje?',
    a: 'Absolutely. We offer transfers across Macedonia and to international destinations, plus private day tours to Ohrid, Matka, Stobi and more.',
  },
  {
    q: 'Is Skopje Taxi Airport the same as Skopje Airport Taxi?',
    a: 'Yes. Our web address is skopjetaxiairport.com, so some people know us as Skopje Taxi Airport. It is the same local company, with the same drivers and the same fixed prices.',
  },
  {
    q: 'Can I change or cancel my booking?',
    a: 'Yes. Plans change — just message us on WhatsApp, Viber or by phone as early as possible and we will update or cancel your booking.',
  },
]

export function Faq({ headingLevel: Heading = 'h2' }: { headingLevel?: 'h1' | 'h2' }) {
  return (
    <section id="faq" className="bg-background">
      <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">Good to know</p>
          <Heading className="mt-2 font-serif text-3xl font-semibold text-foreground md:text-4xl">
            Frequently Asked Questions
          </Heading>
        </div>

        <div className="mt-10 divide-y divide-border rounded-2xl border border-border bg-card">
          {faqs.map((faq) => (
            <details key={faq.q} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium text-foreground">
                {faq.q}
                <Plus
                  className="size-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <div className="pb-5 text-sm leading-relaxed text-muted-foreground">
                <p>{faq.a}</p>
                {faq.link && (
                  <Link
                    href={faq.link.href}
                    className="mt-3 inline-flex items-center gap-1.5 font-semibold text-foreground underline underline-offset-4 transition hover:text-gold"
                  >
                    {faq.link.label} <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
