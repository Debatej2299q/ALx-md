import { phoneFromJid } from '../../src/utils/message.js'

export default {
  info: {
    name: 'members',
    alias: ['memberlist'],
    desc: 'List group members',
    usage: '{prefix}members',
    groupOnly: true,
    adminOnly: true
  },

  async execute(ctx) {
    const metadata = await ctx.getGroupMetadata()
    const participants = metadata.participants || []
    const shown = participants.slice(0, 80)
    const ids = shown.map((participant) => participant.id)
    const lines = shown.map((participant, index) => {
      const phone = phoneFromJid(participant.phoneNumber || participant.id)
      const role = participant.admin ? '🛡️' : '•'
      return `${role} ${index + 1}. @${phone}`
    })
    return ctx.reply(
      [
        `👥 *Group members (${participants.length})*`,
        '',
        lines.join('\n'),
        participants.length > shown.length ? `\n…and ${participants.length - shown.length} more.` : ''
      ]
        .filter(Boolean)
        .join('\n'),
      { mentions: ids }
    )
  }
}
