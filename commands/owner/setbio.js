import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'setbio',
    alias: ['botbio'],
    desc: 'Change the bot profile status',
    usage: '{prefix}setbio <text>',
    ownerOnly: true
  },

  async execute(ctx) {
    const bio = ctx.text
    if (!bio) return ctx.reply(`✏️ Give me a new bio.\nExample: ${ctx.prefix}setbio Powered by ALx-MD`)
    if (bio.length > 139) return ctx.reply('❌ WhatsApp status messages are limited to 139 characters.')
    await ctx.sock.updateProfileStatus(bio)
    settings.set('bot.bio', bio)
    return ctx.reply('✅ Bot profile status updated.')
  }
}
