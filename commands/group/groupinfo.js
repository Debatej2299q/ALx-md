import { settings } from '../../src/config.js'
import { truncate } from '../../src/utils/format.js'

export default {
  info: {
    name: 'groupinfo',
    alias: ['ginfo', 'group'],
    desc: 'Show details about the current group',
    usage: '{prefix}groupinfo',
    groupOnly: true
  },

  async execute(ctx) {
    const metadata = await ctx.getGroupMetadata()
    const participants = metadata.participants || []
    const admins = participants.filter((participant) => participant.admin || participant.isAdmin)
    const created = metadata.creation
      ? new Date(metadata.creation * 1000).toLocaleDateString('en-GB')
      : 'unknown'
    const owner = metadata.ownerPn || metadata.owner || 'unknown'
    const text = [
      '╭━━━〔 GROUP INFO 〕━━━⬣',
      `┃ ✦ Subject : ${metadata.subject || 'unknown'}`,
      `┃ ✦ JID : ${metadata.id}`,
      `┃ ✦ Owner : ${owner.split('@')[0]}`,
      `┃ ✦ Members : ${participants.length}`,
      `┃ ✦ Admins : ${admins.length}`,
      `┃ ✦ Created : ${created}`,
      `┃ ✦ Messages : ${metadata.announce ? 'admins only' : 'everyone'}`,
      `┃ ✦ Settings : ${metadata.restrict ? 'admins only' : 'everyone'}`,
      `┃ ✦ Description : ${truncate(metadata.desc || 'none', 300)}`,
      '╰━━━━━━━━━━━━━━⬣',
      '',
      `> ${settings.get('bot.name', 'ALx-MD')}`
    ].join('\n')

    try {
      const picture = await ctx.sock.profilePictureUrl(ctx.jid, 'image')
      if (picture) return ctx.send({ image: { url: picture }, caption: text })
    } catch {
      // no group picture
    }
    return ctx.reply(text)
  }
}
