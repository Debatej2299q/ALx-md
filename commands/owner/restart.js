import { flush } from '../../src/database.js'

export default {
  info: {
    name: 'restart',
    alias: ['reboot'],
    desc: 'Restart the bot process',
    usage: '{prefix}restart',
    ownerOnly: true
  },

  async execute(ctx) {
    await ctx.reply('♻️ Restarting now. If you use pm2, systemd or Docker, the bot will come back automatically.')
    flush()
    setTimeout(() => process.exit(0), 1500)
    return null
  }
}
