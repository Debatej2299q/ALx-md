import { sleep } from '../../src/utils/format.js'

export default {
  info: {
    name: 'broadcast',
    alias: ['bcast'],
    desc: 'Send a message to every group the bot is in',
    usage: '{prefix}broadcast <message>',
    example: '{prefix}broadcast Maintenance starts in 10 minutes',
    ownerOnly: true,
    cooldown: 30000
  },

  async execute(ctx) {
    const message = ctx.text
    if (!message) return ctx.reply(`📢 Give me a message to broadcast.\nExample: ${ctx.prefix}broadcast Hello everyone`)

    const groups = await ctx.sock.groupFetchAllParticipating()
    const ids = Object.keys(groups || {})
    if (!ids.length) return ctx.reply('ℹ️ The bot is not in any groups.')

    const status = await ctx.reply(`📢 Broadcasting to *${ids.length}* groups...`)
    let sent = 0
    let failed = 0

    for (const jid of ids) {
      try {
        await ctx.sock.sendMessage(jid, { text: `📢 *Broadcast*\n\n${message}` })
        sent += 1
      } catch {
        failed += 1
      }
      await sleep(1200)
    }

    const text = `✅ Broadcast finished.\n\nSent: *${sent}*\nFailed: *${failed}*`
    try {
      await ctx.sock.sendMessage(ctx.jid, { text, edit: status.key })
    } catch {
      await ctx.reply(text)
    }
    return null
  }
}
