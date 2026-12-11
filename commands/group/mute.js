export default {
  info: {
    name: 'mute',
    alias: ['close'],
    desc: 'Only admins can send messages',
    usage: '{prefix}mute',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    await ctx.sock.groupSettingUpdate(ctx.jid, 'announcement')
    await ctx.invalidateGroup()
    return ctx.reply('🔇 Group locked. Only admins can send messages now.')
  }
}
