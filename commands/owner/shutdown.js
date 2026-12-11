import { flush } from '../../src/database.js'

export default {
  info: {
    name: 'shutdown',
    alias: ['stopbot'],
    desc: 'Stop the bot process',
    usage: '{prefix}shutdown',
    ownerOnly: true
  },

  async execute(ctx) {
    await ctx.reply('🛑 Shutting down the bot now.')
    flush()
    setTimeout(() => process.exit(0), 1200)
    return null
  }
}
