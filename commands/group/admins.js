import { phoneFromJid } from '../../src/utils/message.js'

export default {
  info: {
    name: 'admins',
    alias: ['adminlist'],
    desc: 'List the group admins',
    usage: '{prefix}admins',
    groupOnly: true
  },

  async execute(ctx) {
    const metadata = await ctx.getGroupMetadata()
    const admins = metadata.participants.filter(
      (participant) => participant.admin === 'admin' || participant.admin === 'superadmin' || participant.isAdmin
    )
    if (!admins.length) return ctx.reply('❌ No admins found in this group.')

    const ids = admins.map((participant) => participant.id)
    const lines = admins.map((participant) => {
      const phone = phoneFromJid(participant.phoneNumber || participant.id)
      const role = participant.admin === 'superadmin' ? '👑' : '🛡️'
      return `${role} @${phone}`
    })
    return ctx.reply(`🛡️ *Group admins (${admins.length})*\n\n${lines.join('\n')}`, {
      mentions: ids
    })
  }
}
