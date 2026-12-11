import QRCode from 'qrcode'
import { extractQuotedText } from '../../src/utils/message.js'

export default {
  info: {
    name: 'qr',
    alias: ['qrcode'],
    desc: 'Create a QR code image from text',
    usage: '{prefix}qr <text>',
    example: '{prefix}qr https://github.com/Debatej2299q/ALx-md'
  },

  async execute(ctx) {
    const text = ctx.text || extractQuotedText(ctx.m)
    if (!text) return ctx.reply(`❌ Give me text or reply to a message.\nExample: ${ctx.prefix}qr hello world`)
    if (text.length > 1200) return ctx.reply('❌ That text is too long for a QR code.')

    const buffer = await QRCode.toBuffer(text, {
      type: 'png',
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#ffffff' }
    })
    return ctx.send({ image: buffer, caption: '🔳 QR code generated' })
  }
}
