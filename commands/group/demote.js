import { mention } from '../../src/utils/format.js'
import { resolveTarget } from '../../src/utils/target.js'
import { resolveParticipant } from '../../src/utils/permissions.js'

export default {
  info: {
    name: 'demote',
    alias: ['unadmin'],
    desc: 'Remove a member from group admins',
    usage: '{prefix}demote @user',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    const target = resolveTarget(ctx)
    if (!target) return ctx.reply(`🛡️ Mention or reply to the admin to demote.\nExample: ${ctx.prefix}demote @user`)
    const metadata = await ctx.getGroupMetadata()
    const participantJid = resolveParticipant(metadata, target)
    if (!participantJid) return ctx.reply('❌ That user is not in this group.')
    await ctx.sock.groupParticipantsUpdate(ctx.jid, [participantJid], 'demote')
    await ctx.invalidateGroup()
    return ctx.reply(`👤 ${mention(participantJid)} is no longer a group admin.`, { mentions: [participantJid] })
  }
}
