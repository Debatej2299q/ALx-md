export default {
  info: {
    name: 'setdesc',
    alias: ['gdesc'],
    desc: 'Change the group description',
    usage: '{prefix}setdesc <description>',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true
  },

  async execute(ctx) {
    const description = ctx.text
    if (!description) return ctx.reply(`✏️ Give me the new group description.\nExample: ${ctx.prefix}setdesc Welcome to our group!`)
    if (description.length > 2000) return ctx.reply('❌ Group descriptions must be 2000 characters or fewer.')
    await ctx.sock.groupUpdateDescription(ctx.jid, description)
    await ctx.invalidateGroup()
    return ctx.reply('✅ Group description updated.')
  }
}
