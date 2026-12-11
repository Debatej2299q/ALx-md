export default {
  info: {
    name: 'unmute',
    alias: ['open'],
    desc: 'Allow everyone to send messages again',
    usage: '{prefix}unmute',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    await ctx.sock.groupSettingUpdate(ctx.jid, 'not_announcement')
    await ctx.invalidateGroup()
    return ctx.reply('🔊 Group unlocked. Everyone can send messages again.')
  }
}
