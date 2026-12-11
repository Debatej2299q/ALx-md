import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'setprefix',
    alias: ['prefix'],
    desc: 'Change the command prefix',
    usage: '{prefix}setprefix <new prefix>',
    example: '{prefix}setprefix !',
    ownerOnly: true
  },

  async execute(ctx) {
    const value = ctx.text?.trim()
    if (!value) {
      return ctx.reply(
        `🔤 Current prefix: *${settings.getPrefixes().join(', ') || 'none'}*\n\nUse ${ctx.prefix}setprefix <new prefix>\nUse ${ctx.prefix}setprefix none to remove the prefix.`
      )
    }
    if (/\s/.test(value)) return ctx.reply('❌ The prefix cannot contain spaces.')
    if (value.length > 3) return ctx.reply('❌ Keep the prefix to 3 characters or fewer.')
    const prefix = value.toLowerCase() === 'none' ? '' : value
    settings.set('bot.prefix', prefix)
    return ctx.reply(
      prefix
        ? `✅ Prefix changed to *${prefix}*\nExample: ${prefix}menu`
        : '✅ Prefix removed. Commands will no longer work until a prefix is set.'
    )
  }
}
