import { mention } from '../../src/utils/format.js'
import { resolveTarget } from '../../src/utils/target.js'
import { findParticipant, resolveParticipant, sameAsBot } from '../../src/utils/permissions.js'

export default {
  info: {
    name: 'kick',
    alias: ['remove'],
    desc: 'Remove a member from the group',
    usage: '{prefix}kick @user',
    example: '{prefix}kick @user',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    const target = resolveTarget(ctx)
    if (!target) return ctx.reply(`👢 Mention or reply to the member you want to remove.\nExample: ${ctx.prefix}kick @user`)

    const metadata = await ctx.getGroupMetadata()
    const participantJid = resolveParticipant(metadata, target)
    if (!participantJid) return ctx.reply('❌ That user is not in this group.')
    if (sameAsBot(ctx.sock, participantJid)) return ctx.reply('❌ I cannot remove myself.')

    const participant = findParticipant(metadata, participantJid)
    if (participant?.admin && !ctx.isOwner) {
      return ctx.reply('🛡️ I cannot remove a group admin unless the bot owner asks me to.')
    }

    await ctx.sock.groupParticipantsUpdate(ctx.jid, [participantJid], 'remove')
    return ctx.reply(`👢 Removed ${mention(participantJid)} from the group.`, {
      mentions: [participantJid]
    })
  }
}
