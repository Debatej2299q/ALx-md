import { getMedia, downloadMedia, mediaToMessage, mediaFileName, mediaMime } from '../../src/utils/media.js'
import { isViewOnceMessage } from '../../src/utils/message.js'

export default {
  info: {
    name: 'vv',
    alias: ['viewonce', 'rescue'],
    desc: 'Open a view-once photo, video, audio or document',
    usage: '{prefix}vv (reply to a view-once message)',
    cooldown: 5000
  },

  async execute(ctx) {
    if (!isViewOnceMessage(ctx.m)) {
      return ctx.reply('❌ Reply to a *view-once* message with this command.')
    }
    const media = getMedia(ctx.m)
    if (!media) return ctx.reply('❌ I could not find media in that view-once message.')

    const buffer = await downloadMedia(media)
    const fileName = mediaFileName(media)
    const mimetype = mediaMime(media)
    const message = mediaToMessage(media.type, buffer, {
      caption: '🔓 View-once media opened',
      fileName,
      mimetype
    })
    return ctx.send(message)
  }
}
