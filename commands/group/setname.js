export default {
  info: {
    name: 'setname',
    alias: ['gname'],
    desc: 'Change the group name',
    usage: '{prefix}setname <new name>',
    example: '{prefix}setname ALx Squad',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    const name = ctx.text
    if (!name) return ctx.reply(`✏️ Give me the new group name.\nExample: ${ctx.prefix}setname ALx Squad`)
    if (name.length > 100) return ctx.reply('❌ Group names must be 100 characters or fewer.')
    await ctx.sock.groupUpdateSubject(ctx.jid, name)
    await ctx.invalidateGroup()
    return ctx.reply(`✅ Group name changed to *${name}*.`)
  }
}
