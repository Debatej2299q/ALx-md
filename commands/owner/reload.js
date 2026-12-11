export default {
  info: {
    name: 'reload',
    alias: ['reloadcmds'],
    desc: 'Reload command files without restarting',
    usage: '{prefix}reload',
    ownerOnly: true
  },

  async execute(ctx) {
    if (!ctx.reload) return ctx.reply('❌ Reloading is not available.')
    const map = await ctx.reload()
    const count = new Set(map.values()).size
    return ctx.reply(`♻️ Reloaded *${count}* commands.`)
  }
}
