import { formatCommandHelp } from '../../src/utils/help.js'

export default {
  info: {
    name: 'help',
    alias: ['h'],
    desc: 'Show details for one command',
    usage: '{prefix}help <command>',
    example: '{prefix}help sticker'
  },

  async execute(ctx) {
    const name = String(ctx.args[0] || '').toLowerCase()
    if (!name) {
      return ctx.reply(
        `📖 *Help*\n\nUse ${ctx.prefix}help <command> for details.\nExample: ${ctx.prefix}help sticker\n\nUse ${ctx.prefix}menu to see all commands.`
      )
    }

    const command = ctx.commands.get(name)
    if (!command) {
      return ctx.reply(`❌ I could not find *${name}*.\nTry ${ctx.prefix}menu to see the full list.`)
    }

    return ctx.reply(formatCommandHelp(command, ctx.prefix))
  }
}
