import { resolveTarget } from '../../src/utils/target.js'
import { phoneFromJid } from '../../src/utils/message.js'

export default {
  info: {
    name: 'unblock',
    alias: ['unban'],
    desc: 'Unblock a contact',
    usage: '{prefix}unblock <number|@user>',
    ownerOnly: true
  },

  async execute(ctx) {
    const target = resolveTarget(ctx)
    if (!target) return ctx.reply(`✅ Who should I unblock?\nExample: ${ctx.prefix}unblock 919876543210`)
    const jid = target.endsWith('@lid') ? `${phoneFromJid(target)}@s.whatsapp.net` : target
    await ctx.sock.updateBlockStatus(jid, 'unblock')
    return ctx.reply(`✅ Unblocked ${jid.split('@')[0]}.`)
  }
}
