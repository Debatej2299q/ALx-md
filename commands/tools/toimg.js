import sharp from 'sharp'
import { getMedia, downloadMedia } from '../../src/utils/media.js'

export default {
  info: {
    name: 'toimg',
    alias: ['tophoto', 'unstick'],
    desc: 'Convert a sticker into a PNG image',
    usage: '{prefix}toimg (reply to a sticker)',
    cooldown: 5000
  },

  async execute(ctx) {
    const media = getMedia(ctx.m)
    if (!media) return ctx.reply('❌ Reply to a sticker with this command.')
    if (media.type !== 'sticker') return ctx.reply('❌ That is not a sticker.')

    const buffer = await downloadMedia(media)
    const png = await sharp(buffer, { animated: false }).png().toBuffer()
    return ctx.send({ image: png, caption: '🖼️ Sticker converted to PNG' })
  }
}
