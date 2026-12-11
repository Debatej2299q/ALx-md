import ffmpegPath from 'ffmpeg-static'
import { Exif, Sticker, StickerTypes, setFfmpegPath } from 'wa-sticker-formatter'
import { settings } from '../../src/config.js'
import { getMedia, downloadMedia } from '../../src/utils/media.js'

if (ffmpegPath) setFfmpegPath(ffmpegPath)

export default {
  info: {
    name: 'take',
    alias: ['steal', 'wm'],
    desc: 'Change a sticker pack name and author',
    usage: '{prefix}take <pack> | <author>',
    example: '{prefix}take ALx Pack | DebaTej',
    cooldown: 5000
  },

  async execute(ctx) {
    const media = getMedia(ctx.m)
    if (!media) return ctx.reply('❌ Reply to a sticker, image or video with this command.')

    const parts = ctx.text.split('|').map((part) => part.trim()).filter(Boolean)
    const pack = parts[0] || settings.get('bot.name', 'ALx-MD')
    const author = parts[1] || settings.get('owner.name', 'DebaTej')
    const buffer = await downloadMedia(media)

    if (media.type === 'sticker') {
      const out = await new Exif({ pack, author }).add(buffer)
      return ctx.send({ sticker: out })
    }

    const sticker = new Sticker(buffer, {
      pack,
      author,
      type: StickerTypes.FULL,
      categories: ['🤩', '🎉'],
      quality: 80,
      maxSize: 1000 * 1024
    })
    return ctx.send(await sticker.toMessage())
  }
}
