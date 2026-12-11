export default {
  info: {
    name: 'gcjid',
    alias: ['gjid', 'groupjid'],
    desc: 'Get a group JID from a link or the current chat',
    usage: '{prefix}gcjid [group link]',
    example: '{prefix}gcjid https://chat.whatsapp.com/ABC123'
  },

  async execute(ctx) {
    const link = ctx.text
    if (link?.includes('chat.whatsapp.com')) {
      const code = link.match(/chat\.whatsapp\.com\/([A-Za-z0-9]+)/i)?.[1]
      if (!code) return ctx.reply('❌ That does not look like a valid group link.')
      const info = await ctx.sock.groupGetInviteInfo(code)
      return ctx.reply(`👥 *${info.subject}*\nJID: ${info.id}`)
    }

    if (ctx.isGroup) {
      return ctx.reply(`👥 *Group JID*\n${ctx.jid}`)
    }

    return ctx.reply(`ℹ️ Use this in a group or send a group invite link.\nExample: ${ctx.prefix}gcjid https://chat.whatsapp.com/ABC123`)
  }
}
