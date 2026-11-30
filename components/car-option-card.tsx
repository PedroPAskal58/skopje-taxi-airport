import Image from 'next/image'
import { Briefcase, Check, Users } from 'lucide-react'

export function CarOptionCard({
  name,
  type,
  seats,
  luggage,
  image,
  active,
  onSelect,
}: {
  name: string
  type: string
  seats: string
  luggage: string
  image: string
  active: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`flex flex-col overflow-hidden rounded-xl border text-left transition ${
        active ? 'border-gold bg-gold/10 ring-2 ring-gold/30' : 'border-border bg-background hover:border-gold/50'
      }`}
    >
      <span className="relative block aspect-[16/10] w-full bg-secondary">
        <Image src={image} alt="" fill sizes="(min-width: 640px) 280px, 50vw" className="object-cover" />
        {active && (
          <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-gold text-gold-foreground">
            <Check className="size-4" aria-hidden="true" />
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-1 p-3">
        <span className="text-pretty text-sm font-semibold leading-snug text-foreground">{name}</span>
        <span className="text-pretty text-xs leading-snug text-muted-foreground">{type}</span>
        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
            {seats}
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
            {luggage}
          </span>
        </span>
      </span>
    </button>
  )
}
