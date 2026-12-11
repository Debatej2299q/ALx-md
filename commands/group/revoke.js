export default {
  info: {
    name: 'revoke',
    alias: ['resetlink'],
    desc: 'Revoke the current invite link and create a new one',
    usage: '{prefix}revoke',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    const code = await ctx.sock.groupRevokeInvite(ctx.jid)
    if (!code) return ctx.reply('❌ I could not reset the invite link.')
    return ctx.reply(`♻️ *New invite link*\nhttps://chat.whatsapp.com/${code}`)
  }
}
