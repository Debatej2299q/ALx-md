import { resolveTarget } from '../../src/utils/target.js'
import { phoneFromJid } from '../../src/utils/message.js'

export default {
  info: {
    name: 'block',
    alias: ['ban'],
    desc: 'Block a contact',
    usage: '{prefix}block <number|@user>',
    ownerOnly: true
  },

  async execute(ctx) {
    const target = resolveTarget(ctx)
    if (!target) return ctx.reply(`🚫 Who should I block?\nExample: ${ctx.prefix}block 919876543210`)
    const jid = target.endsWith('@lid') ? `${phoneFromJid(target)}@s.whatsapp.net` : target
    await ctx.sock.updateBlockStatus(jid, 'block')
    return ctx.reply(`🚫 Blocked ${jid.split('@')[0]}.`)
  }
}
