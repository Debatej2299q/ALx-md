import { mention } from '../../src/utils/format.js'
import { phoneFromJid } from '../../src/utils/message.js'
import { resolveTarget } from '../../src/utils/target.js'

export default {
  info: {
    name: 'add',
    alias: ['addmember'],
    desc: 'Add a phone number to the group',
    usage: '{prefix}add <number>',
    example: '{prefix}add 919876543210',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    const target = resolveTarget(ctx)
    const number = phoneFromJid(target)
    if (!number || number.length < 7) {
      return ctx.reply(`➕ Give me a phone number with country code.\nExample: ${ctx.prefix}add 919876543210`)
    }
    const jid = `${number}@s.whatsapp.net`
    const result = await ctx.sock.groupParticipantsUpdate(ctx.jid, [jid], 'add')
    const status = Array.isArray(result) ? result[0]?.status : ''
    const messages = {
      200: `✅ Added ${mention(jid)} to the group.`,
      403: '⚠️ WhatsApp blocked the invite. This person may have privacy settings that prevent being added.',
      408: '⚠️ The invite expired. Try again.',
      409: 'ℹ️ That person is already in this group.',
      500: '❌ WhatsApp could not add that number.'
    }
    return ctx.reply(messages[status] || `ℹ️ Invite sent to ${mention(jid)}.`, { mentions: [jid] })
  }
}
