import { z } from 'zod'
import { defaultSchema, defineCollection, defineConfig, fields } from 'v0-cms/config'

// Must match the tour slugs in lib/site.ts. lib/blog.ts looks each one up there, so a slug that
// no longer exists fails the type check instead of rendering an empty card.
const tourSlugs = [
  'matka-self-guided',
  'matka',
  'matka-village-panteleimon',
  'ohrid',
  'stobi',
  'kokino',
  'kosovo-pristina-prizren',
  'bigorski-mavrovo-naum',
  'tetovo-ohrid-bitola',
  'tetovo-ohrid-naum',
] as const

export default defineConfig({
  collections: {
    blog: defineCollection({
      label: 'Blog',
      schema: defaultSchema.extend({
        description: fields
          .textarea()
          .min(1, 'Add a short summary')
          .meta({
            title: 'Summary',
            description: 'One or two sentences. Shown under the title, on the blog page and in Google (up to 160 characters).',
          }),
        category: z
          .string()
          .meta({ title: 'Category', description: 'Small label above the title, e.g. "Nature near Skopje".' })
          .default('Places'),
        panoramic: z.boolean().meta({
          title: 'Panoramic feature',
          description: 'Show this story first among posts from the same day. Use a short title and a wide cover with the subject on the right.',
        }).default(false),
        imageAlt: z
          .string()
          .meta({
            title: 'Cover image description',
            description: 'What the photo shows. Read out by screen readers and used by Google Images.',
          })
          .optional(),
        imageCaption: z
          .string()
          .meta({
            title: 'Cover image caption',
            description:
              'Printed under the cover picture in the article. Use it for a photo credit, or to say the picture is an illustration.',
          })
          .optional(),
        metaTitle: z
          .string()
          .max(60)
          .meta({
            title: 'Search title',
            description: 'Title shown in Google, up to 60 characters. Leave empty to use the post title.',
          })
          .optional(),
        updated: fields.date().meta({ title: 'Last updated' }).optional(),
        facts: z
          .array(z.object({ label: z.string().min(1), value: z.string().min(1) }))
          .meta({ title: 'At a glance', description: 'Short facts listed beside the article.' })
          .default([]),
        tours: z
          .array(z.enum(tourSlugs))
          .meta({
            title: 'Tours at the end',
            description: 'Shown under the article. The first one gets the photo card.',
          })
          .default([]),
      }),
    }),
  },
})
