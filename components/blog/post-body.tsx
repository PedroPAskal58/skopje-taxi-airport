import Image from 'next/image'
import { Content } from 'v0-cms/react'
import { postBlocks, type PostBlock } from '@/lib/blog'
import { cn } from '@/lib/utils'

type Photo = Extract<PostBlock, { type: 'image' }>

export const figureCaption = 'border-b border-border py-2 text-pretty text-sm leading-relaxed text-muted-foreground'

function PostFigure({ src, alt, caption }: Photo) {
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
      {caption && <figcaption className={figureCaption}>{caption}</figcaption>}
    </figure>
  )
}

export function PostBody({ markdown, opening = false }: { markdown: string; opening?: boolean }) {
  const blocks = postBlocks(markdown)
  const firstText = blocks.findIndex((block) => block.type === 'text')

  return (
    <div className="flex flex-col gap-8">
      {blocks.map((block, index) =>
        block.type === 'image' ? (
          <PostFigure key={index} {...block} />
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
