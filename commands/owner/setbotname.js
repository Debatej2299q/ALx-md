import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'setbotname',
    alias: ['botname'],
    desc: 'Change the bot profile name',
    usage: '{prefix}setbotname <name>',
    ownerOnly: true
  },

  async execute(ctx) {
    const name = ctx.text
    if (!name) return ctx.reply(`✏️ Give me a new bot name.\nExample: ${ctx.prefix}setbotname ALx-MD`)
    if (name.length > 25) return ctx.reply('❌ WhatsApp profile names are limited to 25 characters.')
    await ctx.sock.updateProfileName(name)
    settings.set('bot.name', name)
    return ctx.reply(`✅ Bot profile name changed to *${name}*.`)
  }
}
