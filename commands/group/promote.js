import { mention } from '../../src/utils/format.js'
import { resolveTarget } from '../../src/utils/target.js'
import { resolveParticipant } from '../../src/utils/permissions.js'

export default {
  info: {
    name: 'promote',
    alias: ['admin'],
    desc: 'Promote a member to group admin',
    usage: '{prefix}promote @user',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    const target = resolveTarget(ctx)
    if (!target) return ctx.reply(`🛡️ Mention or reply to the member to promote.\nExample: ${ctx.prefix}promote @user`)
    const metadata = await ctx.getGroupMetadata()
    const participantJid = resolveParticipant(metadata, target)
    if (!participantJid) return ctx.reply('❌ That user is not in this group.')
    await ctx.sock.groupParticipantsUpdate(ctx.jid, [participantJid], 'promote')
    await ctx.invalidateGroup()
    return ctx.reply(`🛡️ ${mention(participantJid)} is now a group admin.`, { mentions: [participantJid] })
  }
}
