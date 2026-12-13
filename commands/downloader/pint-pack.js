import { settings } from '../../src/config.js'
import { sleep, titleCase, truncate } from '../../src/utils/format.js'
import {
  downloadPin,
  parsePinterestArgs,
  searchPinterest
} from '../../src/utils/pinterest.js'
import {
  MAX_PACK_STICKERS,
  MIN_PACK_STICKERS,
  sendStickerPack,
  toPackSticker
} from '../../src/utils/sticker-pack.js'

const DEFAULT_COUNT = 10
const SPARE_RESULTS = 8

const collectStickers = async (results, target, pack, author, logger) => {
  const stickers = []
  let failed = 0

  for (const image of results) {
    if (stickers.length >= target) break
    try {
      const buffer = await downloadPin(image.url)
      if (!buffer?.length) throw new Error('Empty image')
      // Convert immediately so only the small WebP is kept in memory.
      const sticker = await toPackSticker(buffer, { pack, author })
      if (!sticker?.length) throw new Error('Empty sticker')
      stickers.push(sticker)
    } catch (error) {
      failed += 1
      logger?.debug(`Pinterest pack item failed: ${error.message}`)
    }
    await sleep(150)
  }

  return { stickers, failed }
}

const sendFallbackStickers = async (ctx, stickers) => {
  let sent = 0
  for (const sticker of stickers) {
    try {
      await ctx.send({ sticker })
      sent += 1
    } catch (error) {
      ctx.logger?.debug(`Pinterest fallback sticker failed: ${error.message}`)
    }
    await sleep(500)
  }
  return sent
}

export default {
  info: {
    name: 'pint-pack',
    alias: ['pinpack', 'pintpack', 'pinterest-pack'],
    desc: 'Send a real WhatsApp sticker pack built from a Pinterest search',
    usage: '{prefix}pint-pack <query> [quantity]',
    example: '{prefix}pint-pack cat aesthetic 10',
    cooldown: 30000
  },

  async execute(ctx) {
    const parsed = parsePinterestArgs(ctx.args, {
      defaultMode: 'sticker',
      defaultCount: DEFAULT_COUNT,
      maxCount: MAX_PACK_STICKERS,
      allowMode: false
    })

    const query = parsed.query

    if (!query) {
      return ctx.reply(
        [
          '🧩 *Pinterest Sticker Pack*',
          `Usage: ${ctx.prefix}pint-pack <query> [quantity]`,
          `Example: ${ctx.prefix}pint-pack cat aesthetic 10`,
          `Quantity: ${MIN_PACK_STICKERS}–${MAX_PACK_STICKERS} (default ${DEFAULT_COUNT})`,
          '',
          'The result is sent as a single WhatsApp sticker pack you can add with one tap.'
        ].join('\n')
      )
    }

    const count = Math.min(Math.max(parsed.count, MIN_PACK_STICKERS), MAX_PACK_STICKERS)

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
    const author = ctx.pushName || settings.get('owner.name', 'ALx-MD')
    const description = truncate(`Stickers for ${pack}`, 100)

    await ctx.reply(
      [
        '🧩 *Building sticker pack*',
        `🔎 Query : ${query}`,
        `📦 Pack  : ${pack}`,
        `🎯 Target: ${count} sticker${count > 1 ? 's' : ''}`,
        '',
        '⏳ Downloading and converting…'
      ].join('\n')
    )

    const { stickers, failed } = await collectStickers(results, count, pack, author, ctx.logger)

    if (!stickers.length) {
      return ctx.reply('❌ I found results but could not download any of them. Please try again.')
    }

    if (stickers.length < MIN_PACK_STICKERS) {
      const sent = await sendFallbackStickers(ctx, stickers)
      return ctx.reply(
        `⚠️ Only ${stickers.length} sticker${stickers.length > 1 ? 's' : ''} could be prepared, ` +
          `so I sent ${sent} separately instead of a pack (a pack needs at least ${MIN_PACK_STICKERS}).`
      )
    }

    try {
      const result = await sendStickerPack(ctx.sock, ctx.jid, {
        stickers,
        name: pack,
        publisher: author,
        description,
        quoted: ctx.m,
        logger: ctx.logger
      })

      await ctx.react('✅')

      const lines = [
        `✅ *Sticker pack sent* — ${result.stickerCount} sticker${result.stickerCount > 1 ? 's' : ''}`,
        `📦 Pack: ${pack}`,
        '',
        'Tap the pack in WhatsApp to add all stickers at once.'
      ]
      if (failed || result.failed) {
        const skipped = failed + (result.failed || 0)
        lines.push(`⚠️ ${skipped} image${skipped > 1 ? 's were' : ' was'} skipped.`)
      }
      return ctx.reply(lines.join('\n'))
    } catch (error) {
      ctx.logger?.warn(`Sticker pack send failed: ${error.message}`)
    }

    // Fallback: still deliver the stickers as individual messages so the user
    // gets their result even when the pack message is not supported.
    const sent = await sendFallbackStickers(ctx, stickers)
    if (!sent) {
      return ctx.reply('❌ Could not send the sticker pack or individual stickers. Please try again.')
    }
    return ctx.reply(
      `⚠️ The sticker pack message is not supported right now, so I sent ${sent} sticker${sent > 1 ? 's' : ''} separately.`
    )
  }
}
