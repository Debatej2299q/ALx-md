export default {
  info: {
    name: 'link',
    alias: ['gclink', 'invite'],
    desc: 'Get the group invite link',
    usage: '{prefix}link',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    const code = await ctx.sock.groupInviteCode(ctx.jid)
    if (!code) return ctx.reply('❌ I could not get the invite link.')
    return ctx.reply(`🔗 *Group invite link*\nhttps://chat.whatsapp.com/${code}`)
  }
}
