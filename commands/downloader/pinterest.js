import ffmpegPath from 'ffmpeg-static'
import sharp from 'sharp'
import { Sticker, StickerTypes, setFfmpegPath } from 'wa-sticker-formatter'
import { settings } from '../../src/config.js'
import { sleep } from '../../src/utils/format.js'
import {
  downloadPin,
  parsePinterestArgs,
  searchPinterest
} from '../../src/utils/pinterest.js'

if (ffmpegPath) setFfmpegPath(ffmpegPath)

const MAX_COUNT = 10
const DEFAULT_COUNT = 3
const SPARE_RESULTS = 5

const isJpeg = (buffer) => buffer?.[0] === 0xff && buffer?.[1] === 0xd8
const isPng = (buffer) => buffer?.slice(1, 4).toString('ascii') === 'PNG'

const normalizeImage = async (buffer) => {
  if (isJpeg(buffer) || isPng(buffer)) return buffer
  return sharp(buffer).rotate().jpeg({ quality: 90, mozjpeg: true }).toBuffer()
}

const toSticker = async (buffer, pack, author) => {
  const sticker = new Sticker(buffer, {
    pack,
    author,
    type: StickerTypes.FULL,
    quality: 80,
    maxSize: 1000 * 1024
  })
  return sticker.toMessage()
}

export default {
  info: {
    name: 'pinterest',
    alias: ['pint', 'pin'],
    desc: 'Search Pinterest and send images or stickers',
    usage: '{prefix}pint <query> s|img <quantity>',
    example: '{prefix}pint cat aesthetic img 3',
    cooldown: 12000
  },

  async execute(ctx) {
    const { mode, count, query } = parsePinterestArgs(ctx.args, {
      defaultMode: 'image',
      defaultCount: DEFAULT_COUNT,
      maxCount: MAX_COUNT
    })

    if (!query) {
      return ctx.reply(
        [
          '📌 *Pinterest*',
          `Usage: ${ctx.prefix}pint <query> s|img <quantity>`,
          `Example: ${ctx.prefix}pint cat aesthetic img 3`,
          '',
          '• `s` / `sticker` → send as stickers',
          '• `img` / `image` → send as photos (default)',
          `• Quantity: 1–${MAX_COUNT} (default ${DEFAULT_COUNT})`,
          `• Order does not matter: ${ctx.prefix}pint s 5 cat works too.`
        ].join('\n')
      )
    }

    await ctx.react('📌')

    let results
    try {
      results = await searchPinterest(query, { limit: Math.min(count + SPARE_RESULTS, 20) })
    } catch (error) {
      ctx.logger?.warn(`Pinterest search failed: ${error.message}`)
      return ctx.reply('❌ Pinterest search failed. Please try again in a moment.')
    }

    if (!results.length) {
      return ctx.reply(`❌ No Pinterest results found for *${query}*. Try a different search.`)
    }

    const pack = settings.get('bot.name', 'ALx-MD')
    const author = settings.get('owner.name', 'DebaTej')
    let sent = 0
    let failed = 0

    for (const image of results) {
      if (sent >= count) break
      try {
        const buffer = await downloadPin(image.url)
        if (mode === 'sticker') {
          await ctx.send(await toSticker(buffer, pack, author))
        } else {
          const photo = await normalizeImage(buffer)
          await ctx.send({
            image: photo,
            caption:
              sent === 0
                ? `📌 *Pinterest* — ${query}\n🖼️ ${count} image${count > 1 ? 's' : ''} requested`
                : ''
          })
        }
        sent += 1
      } catch (error) {
        failed += 1
        ctx.logger?.debug(`Pinterest item failed: ${error.message}`)
      }
      await sleep(600)
    }

    if (!sent) {
      return ctx.reply('❌ I found results but could not download them. Please try again.')
    }
    if (sent < count) {
      await ctx.reply(`⚠️ Sent ${sent}/${count} ${mode === 'sticker' ? 'stickers' : 'images'}.`)
    }
    return ctx.react('✅')
  }
}
