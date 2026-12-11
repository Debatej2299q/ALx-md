import { extractQuotedText } from '../../src/utils/message.js'

const BASE64 = /^[A-Za-z0-9+/=\s]+$/

export default {
  info: {
    name: 'base64',
    alias: ['b64'],
    desc: 'Encode or decode Base64 text',
    usage: '{prefix}base64 <encode|decode> <text>',
    example: '{prefix}base64 encode hello world'
  },

  async execute(ctx) {
    const mode = String(ctx.args[0] || '').toLowerCase()
    const text = ctx.args.slice(1).join(' ') || extractQuotedText(ctx.m)
    if (!['encode', 'decode'].includes(mode) || !text) {
      return ctx.reply(`🔐 Usage: ${ctx.prefix}base64 encode <text>\nOr: ${ctx.prefix}base64 decode <base64>`)
    }

    if (mode === 'encode') {
      return ctx.reply(`🔐 *Base64 encoded*\n\`\`\`${Buffer.from(text).toString('base64')}\`\`\``)
    }

    if (!BASE64.test(text)) return ctx.reply('❌ That does not look like valid Base64.')
    const decoded = Buffer.from(text, 'base64').toString('utf8')
    return ctx.reply(`🔓 *Base64 decoded*\n\`\`\`${decoded}\`\`\``)
  }
}
