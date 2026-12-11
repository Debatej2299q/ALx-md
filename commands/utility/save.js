import {
  getMedia,
  downloadMedia,
  mediaToMessage,
  mediaFileName,
  mediaMime
} from '../../src/utils/media.js'

export default {
  info: {
    name: 'save',
    alias: ['keep', 'download'],
    desc: 'Save a replied media message into the chat',
    usage: '{prefix}save (reply to media)',
    cooldown: 5000
  },

  async execute(ctx) {
    const media = getMedia(ctx.m)
    if (!media) return ctx.reply('❌ Reply to an image, video, audio, sticker or document.')

    const buffer = await downloadMedia(media)
    const message = mediaToMessage(media.type, buffer, {
      caption: '💾 Saved media',
      fileName: mediaFileName(media),
      mimetype: mediaMime(media)
    })
    return ctx.send(message)
  }
}
