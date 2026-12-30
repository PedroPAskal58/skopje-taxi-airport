import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { FigureCaption } from '@/components/blog/post-body'
import { postImage, postMeta, postPath, type BlogPost } from '@/lib/blog'
import { cn } from '@/lib/utils'

export const kicker = 'text-xs font-semibold uppercase tracking-widest text-gold'
const dateline = 'text-xs font-semibold uppercase tracking-wide text-muted-foreground'
// The headline link covers the whole story, so the photo and summary are clickable without extra links.
const headlineLink =
  "decoration-1 underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline"

export function LeadStory({ post }: { post: BlogPost }) {
  const image = postImage(post)

  return (
    <article className="group relative grid gap-6 lg:grid-cols-12 lg:gap-10">
      <div className={cn(
        'relative overflow-hidden bg-secondary lg:order-last lg:col-span-7',
        post.data.portraitCover ? 'aspect-square' : 'aspect-video lg:aspect-[4/3]',
      )}>
        <Image
          src={image.url}
          alt={image.alt}
          fill
          priority
          sizes="(min-width: 1152px) 620px, (min-width: 1024px) 56vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col lg:col-span-5 lg:justify-center lg:border-r lg:border-border lg:pr-10">
        <p className={kicker}>{post.data.category}</p>
        <h2 className="mt-3 text-balance font-serif text-4xl font-semibold leading-[1.1] text-foreground lg:text-5xl">
          <Link href={postPath(post)} className={headlineLink}>
            {post.title}
          </Link>
        </h2>
        <p className="mt-5 text-pretty font-serif text-lg leading-relaxed text-muted-foreground">
          {post.data.description}
        </p>
        <p className={cn(dateline, 'mt-6')}>{postMeta(post)}</p>
        <p aria-hidden="true" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
          Read the story <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </p>
      </div>
    </article>
  )
}

type PhotoCredits = BlogPost['data']['photoCredits']

function StoryRow({ post, credits }: { post: BlogPost; credits?: PhotoCredits }) {
  const image = postImage(post)

  return (
    <article className="group relative grid gap-5 py-8 sm:grid-cols-[2fr_3fr] sm:gap-8">
      <figure>
        <div className={cn(
          'relative overflow-hidden bg-secondary',
          post.data.portraitCover ? 'aspect-square' : 'aspect-video sm:aspect-[3/2]',
        )}>
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="(min-width: 1152px) 290px, (min-width: 640px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
        {credits && <FigureCaption src={image.url} credits={credits} className="relative z-10 w-fit pt-1.5" />}
      </figure>
      <div className="flex flex-col justify-center">
        <p className={kicker}>{post.data.category}</p>
        <h3 className="mt-2 text-balance font-serif text-2xl font-semibold leading-tight text-foreground md:text-3xl">
          <Link href={postPath(post)} className={headlineLink}>
            {post.title}
          </Link>
        </h3>
        <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">{post.data.description}</p>
        <p className={cn(dateline, 'mt-4')}>{postMeta(post)}</p>
      </div>
    </article>
  )
}

export function StoryList({ posts, className, credits }: { posts: BlogPost[]; className?: string; credits?: PhotoCredits }) {
  return (
    <ul className={cn('divide-y divide-border', className)}>
      {posts.map((post) => (
        <li key={post.slug}>
          <StoryRow post={post} credits={credits} />
        </li>
      ))}
    </ul>
  )
}
