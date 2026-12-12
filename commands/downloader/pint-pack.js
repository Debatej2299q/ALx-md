import ffmpegPath from 'ffmpeg-static'
import { Sticker, StickerTypes, setFfmpegPath } from 'wa-sticker-formatter'
import { settings } from '../../src/config.js'
import { sleep, titleCase, truncate } from '../../src/utils/format.js'
import {
  downloadPin,
  parsePinterestArgs,
  searchPinterest
} from '../../src/utils/pinterest.js'

if (ffmpegPath) setFfmpegPath(ffmpegPath)

const MAX_COUNT = 20
const DEFAULT_COUNT = 10
const SPARE_RESULTS = 8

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
    name: 'pint-pack',
    alias: ['pinpack', 'pintpack', 'pinterest-pack'],
    desc: 'Build a Pinterest sticker pack from a search',
    usage: '{prefix}pint-pack <query> [quantity]',
    example: '{prefix}pint-pack cat aesthetic 10',
    cooldown: 30000
  },

  async execute(ctx) {
    const { count, query } = parsePinterestArgs(ctx.args, {
      defaultMode: 'sticker',
      defaultCount: DEFAULT_COUNT,
      maxCount: MAX_COUNT,
      allowMode: false
    })

    if (!query) {
      return ctx.reply(
        [
          '🧩 *Pinterest Sticker Pack*',
          `Usage: ${ctx.prefix}pint-pack <query> [quantity]`,
          `Example: ${ctx.prefix}pint-pack cat aesthetic 10`,
          `Quantity: 1–${MAX_COUNT} (default ${DEFAULT_COUNT})`
        ].join('\n')
      )
    }

    await ctx.react('🧩')

    let results
    try {
      results = await searchPinterest(query, { limit: Math.min(count + SPARE_RESULTS, 40) })
    } catch (error) {
      ctx.logger?.warn(`Pinterest pack search failed: ${error.message}`)
      return ctx.reply('❌ Pinterest search failed. Please try again in a moment.')
    }

    if (!results.length) {
      return ctx.reply(`❌ No Pinterest results found for *${query}*. Try a different search.`)
    }

    const pack = truncate(titleCase(query), 24) || 'Pinterest'
    const author = settings.get('owner.name', 'ALx-MD')

    await ctx.reply(
      [
        '🧩 *Building sticker pack*',
        `🔎 Query : ${query}`,
        `📦 Pack  : ${pack}`,
        `🎯 Target: ${count} sticker${count > 1 ? 's' : ''}`,
        '',
        'Sending stickers now…'
      ].join('\n')
    )

    let sent = 0
    let failed = 0

    for (const image of results) {
      if (sent >= count) break
      try {
        const buffer = await downloadPin(image.url)
        await ctx.send(await toSticker(buffer, pack, author))
        sent += 1
      } catch (error) {
        failed += 1
        ctx.logger?.debug(`Pinterest pack item failed: ${error.message}`)
      }
      await sleep(800)
    }

    if (!sent) {
      return ctx.reply('❌ I found results but could not build the pack. Please try again.')
    }
    if (sent < count) {
      await ctx.reply(
        `⚠️ Pack finished with ${sent}/${count} stickers${failed ? ` (${failed} failed)` : ''}.`
      )
    }
    return ctx.react('✅')
  }
}
