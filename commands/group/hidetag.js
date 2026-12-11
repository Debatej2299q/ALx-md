export default {
  info: {
    name: 'hidetag',
    alias: ['ht'],
    desc: 'Send a message and silently mention everyone',
    usage: '{prefix}hidetag [message]',
    example: '{prefix}hidetag Important update',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true,
    cooldown: 10000
  },

  async execute(ctx) {
    const metadata = await ctx.getGroupMetadata()
    const targets = metadata.participants.map((participant) => participant.id).filter(Boolean)
    if (!targets.length) return ctx.reply('❌ There is nobody to mention.')
    return ctx.send(ctx.text || '📢 Attention!', { mentions: targets })
  }
}
