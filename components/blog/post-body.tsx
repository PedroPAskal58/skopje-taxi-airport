import Image from 'next/image'
import { Content } from 'v0-cms/react'
import { postBlocks, type BlogPost, type PostBlock } from '@/lib/blog'
import { cn } from '@/lib/utils'

type Photo = Extract<PostBlock, { type: 'image' }>
type PhotoCredits = BlogPost['data']['photoCredits']

const creditLink = 'underline decoration-current/50 underline-offset-3 hover:text-foreground focus-visible:text-foreground'

export function FigureCaption({ src, caption, credits, className }: {
  src: string
  caption?: string
  credits: PhotoCredits
  className?: string
}) {
  const credit = credits.find((item) => item.image === src)
  if (!caption && !credit) return null

  return (
    <figcaption className={className}>
      <div className={cn('font-sans text-sm leading-relaxed text-muted-foreground', caption && 'border-b border-border py-2')}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          {caption && <span className={cn('text-pretty', credit && 'text-foreground')}>{caption}</span>}
          {credit && (
            <small className="text-pretty text-xs leading-normal">
              Photo: <a href={credit.source} className={creditLink}>{credit.photographer}</a>
              {credit.copyright && ` ${credit.copyright}`}
              {credit.license && (
                <>
                  {' · '}
                  <a href={credit.license.url} rel="license" className={cn(creditLink, 'whitespace-nowrap')}>
                    {credit.license.name}
                  </a>
                </>
              )}
              {credit.changes && ` · ${credit.changes}`}
            </small>
          )}
        </div>
      </div>
    </figcaption>
  )
}

function PostFigure({ src, alt, caption, credits }: Photo & { credits: PhotoCredits }) {
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden bg-secondary">
        {src.startsWith('/') ? (
          <Image src={src} alt={alt} fill sizes="(min-width: 768px) 672px, 100vw" className="object-cover" />
        ) : (
          // next/image only accepts hosts listed in next.config, so a photo linked from elsewhere stays a plain image.
          <img src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        )}
      </div>
      <FigureCaption src={src} caption={caption} credits={credits} />
    </figure>
  )
}

export function PostBody({ markdown, credits, opening = false }: {
  markdown: string
  credits: PhotoCredits
  opening?: boolean
}) {
  const blocks = postBlocks(markdown)
  const firstText = blocks.findIndex((block) => block.type === 'text')

  return (
    <div className="flex flex-col gap-8">
      {blocks.map((block, index) =>
        block.type === 'image' ? (
          <PostFigure key={index} {...block} credits={credits} />
        ) : (
          <Content
            key={index}
            markdown={block.markdown}
            className={cn('article-body', opening && index === firstText && 'article-intro')}
          />
        ),
      )}
    </div>
  )
}
