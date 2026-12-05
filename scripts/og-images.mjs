// Builds the 1200×630 JPG link-preview image for every page photo in public/images.
// Run `pnpm og-images` after adding or replacing a photo; existing up-to-date files are skipped.
import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const source = path.join(process.cwd(), 'public/images')
const target = path.join(process.cwd(), 'public/og')

async function modifiedAt(file) {
  return stat(file).then((info) => info.mtimeMs, () => 0)
}

await mkdir(target, { recursive: true })

for (const file of (await readdir(source)).filter((name) => name.endsWith('.webp')).sort()) {
  const input = path.join(source, file)
  const output = path.join(target, file.replace(/\.webp$/, '.jpg'))
  if ((await modifiedAt(output)) >= (await modifiedAt(input))) continue

  await sharp(input)
    .resize(1200, 630, { fit: 'cover', position: sharp.strategy.attention })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(output)
  console.log(`og/${path.basename(output)}`)
}
