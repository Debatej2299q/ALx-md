import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'mode',
    alias: ['pm'],
    desc: 'Switch between private and public mode',
    usage: '{prefix}mode [private|public]',
    ownerOnly: true
  },

  async execute(ctx) {
    const action = String(ctx.args[0] || '').toLowerCase()
    if (!['private', 'public'].includes(action)) {
      return ctx.reply(
        [
          `🔐 *Current mode:* ${settings.isPrivate() ? 'private' : 'public'}`,
          '',
          `Use ${ctx.prefix}mode private — only the owner can use commands.`,
          `Use ${ctx.prefix}mode public — everyone can use commands.`
        ].join('\n')
      )
    }
    const privateMode = action === 'private'
    settings.set('bot.privateMode', privateMode)
    return ctx.reply(`✅ Bot is now in *${privateMode ? 'private' : 'public'}* mode.`)
  }
}
