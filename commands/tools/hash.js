import crypto from 'node:crypto'
import { extractQuotedText } from '../../src/utils/message.js'

const ALGOS = ['md5', 'sha1', 'sha256', 'sha512']

export default {
  info: {
    name: 'hash',
    alias: ['digest'],
    desc: 'Create a cryptographic hash of text',
    usage: '{prefix}hash [algorithm] <text>',
    example: '{prefix}hash sha256 hello'
  },

  async execute(ctx) {
    const args = [...ctx.args]
    let algo = 'sha256'
    if (args[0] && ALGOS.includes(args[0].toLowerCase())) {
      algo = args.shift().toLowerCase()
    }
    const text = args.join(' ') || extractQuotedText(ctx.m)
    if (!text) return ctx.reply(`#️⃣ Give me text to hash.\nExample: ${ctx.prefix}hash sha256 hello`)

    const digest = crypto.createHash(algo).update(text).digest('hex')
    return ctx.reply(`#️⃣ *${algo.toUpperCase()}*\n\`\`\`${digest}\`\`\``)
  }
}
