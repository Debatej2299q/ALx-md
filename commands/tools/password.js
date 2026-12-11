import crypto from 'node:crypto'
import { clamp } from '../../src/utils/format.js'

const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+'

export default {
  info: {
    name: 'password',
    alias: ['passgen'],
    desc: 'Generate a strong random password',
    usage: '{prefix}password [length]',
    example: '{prefix}password 20'
  },

  async execute(ctx) {
    const length = clamp(Number(ctx.args[0]) || 16, 8, 128)
    let password = ''
    for (let index = 0; index < length; index += 1) {
      password += CHARSET[crypto.randomInt(0, CHARSET.length)]
    }
    return ctx.reply(`🔑 *Password (${length})*\n\`\`\`${password}\`\`\``)
  }
}
