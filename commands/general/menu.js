import { settings } from '../../src/config.js'
import { formatMenu, formatCommandHelp, uniqueCommands } from '../../src/utils/help.js'
import { runtime } from '../../src/utils/format.js'

export default {
  info: {
    name: 'menu',
    alias: ['commands', 'cmds'],
    desc: 'Show every command grouped by category',
    usage: '{prefix}menu',
    example: '{prefix}menu fun'
  },

  async execute(ctx) {
    const requested = ctx.args[0]
    if (requested) {
      const command = ctx.commands.get(String(requested).toLowerCase())
      if (command) return ctx.reply(formatCommandHelp(command, ctx.prefix))
      return ctx.reply(`❌ Unknown command: *${requested}*\nTry ${ctx.prefix}menu to see the full list.`)
    }

    const unique = uniqueCommands(ctx.commands)
    return ctx.reply(
      formatMenu({
        commands: ctx.commands,
        prefix: ctx.prefix,
        isOwner: ctx.isOwner,
        uptime: runtime(process.uptime()),
        botName: settings.get('bot.name', 'ALx-MD'),
        ownerName: settings.get('owner.name', ''),
        version: settings.get('bot.version', '3.0.0'),
        mode: settings.isPrivate() ? '🔒 private' : '🌐 public'
      })
    )
  }
}
