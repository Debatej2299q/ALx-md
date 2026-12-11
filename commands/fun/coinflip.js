import { pick } from '../../src/utils/format.js'

export default {
  info: {
    name: 'coinflip',
    alias: ['flip', 'toss'],
    desc: 'Flip a coin',
    usage: '{prefix}coinflip'
  },

  async execute(ctx) {
    const result = pick(['Heads 🪙', 'Tails 🪙'])
    return ctx.reply(`🪙 The coin landed on *${result}*`)
  }
}
