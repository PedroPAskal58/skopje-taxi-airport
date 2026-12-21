import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, CalendarDays, Clock3, Mountain } from 'lucide-react'
import { formatDate } from 'v0-cms/react'
import { journal, postImage, postUpdated, readingMinutes, type BlogPost } from '@/lib/blog'
import { site } from '@/lib/site'

export function PanoramicCover({ post }: { post: BlogPost }) {
  const image = postImage(post)
  const date = postUpdated(post)

  return (
    <header className="story-panorama relative isolate bg-foreground text-primary-foreground">
      <div className="absolute inset-x-0 top-0 -z-20 h-[70%] sm:h-full">
        <Image
          src={image.url}
          alt={image.alt}
          fill
          preload
          sizes="100vw"
          className="object-cover object-[67%_center] sm:object-center"
        />
      </div>
      <div className="mx-auto flex min-h-[33rem] max-w-6xl flex-col justify-between px-6 pt-7 pb-9 sm:min-h-[30rem] sm:pt-9 sm:pb-14 lg:min-h-[clamp(32rem,40vw,42rem)] lg:pb-16">
        <Link
          href={journal.path}
          className="inline-flex w-fit items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {journal.name}
        </Link>
        <div className="mt-52 sm:mt-14 sm:w-[60%]">
          <p className="flex items-center gap-2.5 text-sm font-bold tracking-[0.15em] uppercase">
            <Mountain className="size-5" aria-hidden="true" />
            {post.data.category}
          </p>
          <h1 className="mt-4 text-balance font-serif text-[clamp(2.75rem,13vw,5rem)] font-medium leading-[1.03] tracking-[-0.045em] sm:text-[clamp(3.5rem,7.5vw,6.5rem)]">
            {post.title}
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed font-medium md:text-xl">{post.data.description}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium sm:gap-x-5">
            <span className="sr-only">By {site.name}</span>
            {date && (
              <span className="inline-flex items-center gap-2">
                <CalendarDays aria-hidden="true" className="size-4" />
                {post.data.updated && 'Updated '}
                <time dateTime={date}>{formatDate(date)}</time>
              </span>
            )}
            {date && <span aria-hidden="true" className="h-4 w-px bg-current/50" />}
            <span className="inline-flex items-center gap-2">
              <Clock3 aria-hidden="true" className="size-4" />
              {readingMinutes(post)} min read
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
