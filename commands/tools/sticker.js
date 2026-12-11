import ffmpegPath from 'ffmpeg-static'
import { Sticker, StickerTypes, setFfmpegPath } from 'wa-sticker-formatter'
import { settings } from '../../src/config.js'
import { getMedia, downloadMedia } from '../../src/utils/media.js'

if (ffmpegPath) setFfmpegPath(ffmpegPath)

export default {
  info: {
    name: 'sticker',
    alias: ['s', 'stiker'],
    desc: 'Convert an image, GIF or short video into a WhatsApp sticker',
    usage: '{prefix}sticker (reply to media)',
    example: '{prefix}sticker',
    cooldown: 5000
  },

  async execute(ctx) {
    const media = getMedia(ctx.m)
    if (!media) {
      return ctx.reply(
        '❌ Reply to an image, GIF or short video with this command.\nYou can also send media with a caption starting with the command.'
      )
    }
    if (!['image', 'video', 'sticker'].includes(media.type)) {
      return ctx.reply('❌ Only images, GIFs and short videos can become stickers.')
    }
    if (media.type === 'sticker') {
      return ctx.reply(`ℹ️ That is already a sticker. Use ${ctx.prefix}take to change its pack name.`)
    }

    const pack = settings.get('bot.name', 'ALx-MD')
    const author = settings.get('owner.name', 'DebaTej')
    await ctx.react('🎨')

    const buffer = await downloadMedia(media)
    const sticker = new Sticker(buffer, {
      pack,
      author,
      type: StickerTypes.FULL,
      categories: ['🤩', '🎉'],
      quality: 80,
      maxSize: 1000 * 1024,
      fps: 15,
      maxDuration: 10
    })
    const message = await sticker.toMessage()
    return ctx.send(message)
  }
}
