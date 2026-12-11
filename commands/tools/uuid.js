import crypto from 'node:crypto'
import { clamp } from '../../src/utils/format.js'

export default {
  info: {
    name: 'uuid',
    alias: ['guid'],
    desc: 'Generate one or more UUID v4 values',
    usage: '{prefix}uuid [count]',
    example: '{prefix}uuid 3'
  },

  async execute(ctx) {
    const count = clamp(Number(ctx.args[0]) || 1, 1, 10)
    const values = Array.from({ length: count }, () => crypto.randomUUID())
    return ctx.reply(`🆔 *UUID${count > 1 ? 's' : ''}*\n\`\`\`${values.join('\n')}\`\`\``)
  }
}
