import { sleep } from '../../src/utils/format.js'
import { normalizeJid } from '../../src/utils/message.js'

export default {
  info: {
    name: 'leave',
    alias: ['leavegroup'],
    desc: 'Leave the current group or a group by JID',
    usage: '{prefix}leave [group JID]',
    ownerOnly: true
  },

  async execute(ctx) {
    const target = ctx.args[0] ? normalizeJid(ctx.args[0]) : ctx.isGroup ? ctx.jid : ''
    if (!target || !target.endsWith('@g.us')) {
      return ctx.reply(`👋 Use this in a group or give me a group JID.\nExample: ${ctx.prefix}leave 1234567890@g.us`)
    }
    await ctx.reply(`👋 Leaving ${target} now.`)
    await sleep(1200)
    await ctx.sock.groupLeave(target)
    return null
  }
}
