export default {
  info: {
    name: 'join',
    alias: ['joinlink'],
    desc: 'Join a group from an invite link',
    usage: '{prefix}join <group link>',
    example: '{prefix}join https://chat.whatsapp.com/ABC123',
    ownerOnly: true
  },

  async execute(ctx) {
    const link = ctx.text
    if (!link) return ctx.reply(`🔗 Give me a group invite link.\nExample: ${ctx.prefix}join https://chat.whatsapp.com/ABC123`)
    const code = link.match(/chat\.whatsapp\.com\/([A-Za-z0-9]+)/i)?.[1]
    if (!code) return ctx.reply('❌ That does not look like a valid WhatsApp group link.')
    const jid = await ctx.sock.groupAcceptInvite(code)
    return ctx.reply(jid ? `✅ Joined the group: ${jid}` : '✅ Join request accepted.')
  }
}
