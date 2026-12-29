// Generates public/og-card.png, the 1200x630 image every page points at with
// og:image. Run it again if the logo or the leather picture changes:
//   node scripts/make-og-card.mjs
//
// The site's own black leather (public/images/film) with the white logo on it.
// Text is deliberately absent: the brand fonts ship as woff2, which the SVG
// rasteriser cannot load, and the logo is already a wordmark.
import { stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'

const root = resolve(import.meta.dirname, '..')
const WIDTH = 1200
const HEIGHT = 630
const LOGO_WIDTH = 620

const logo = await sharp(resolve(root, 'public/wave-logo-white.webp')).resize({ width: LOGO_WIDTH }).png().toBuffer()
// The same darkening the pages use, so the logo reads on any part of the picture.
const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><rect width="${WIDTH}" height="${HEIGHT}" fill="#000" fill-opacity="0.45" /></svg>`)

const out = resolve(root, 'public/og-card.png')
await sharp(resolve(root, 'public/images/film/leather-2560.webp'))
  .resize(WIDTH, HEIGHT, { fit: 'cover' })
  .composite([{ input: shade }, { input: logo, gravity: 'centre' }])
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toFile(out)

const { width, height, format } = await sharp(out).metadata()
const { size } = await stat(out)
console.log(`Wrote public/og-card.png: ${width}x${height} ${format}, ${(size / 1024).toFixed(1)} kB`)
