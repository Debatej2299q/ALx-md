import { getMentioned, getQuotedParticipant, normalizeJid, phoneFromJid } from '../../src/utils/message.js'

const getTarget = (ctx) => {
  const mentioned = getMentioned(ctx.m)
  if (mentioned.length) return mentioned[0]
  const quoted = getQuotedParticipant(ctx.m)
  if (quoted) return quoted
  const raw = ctx.args[0]
  if (raw) {
    if (raw.includes('@')) return normalizeJid(raw)
    const digits = phoneFromJid(raw)
    if (digits.length >= 7) return `${digits}@s.whatsapp.net`
  }
  return ctx.sender.jid
}

export default {
  info: {
    name: 'getpp',
    alias: ['pp', 'avatar'],
    desc: 'Fetch a user profile picture',
    usage: '{prefix}getpp [@user]',
    example: '{prefix}getpp @user'
  },

  async execute(ctx) {
    const target = getTarget(ctx)
    let picture = ''
    try {
      picture = (await ctx.sock.profilePictureUrl(target, 'image')) || ''
    } catch {
      picture = ''
    }
    if (!picture) return ctx.reply('❌ That user does not have a visible profile picture.')
    return ctx.send({ image: { url: picture }, caption: '🖼️ Profile picture' })
  }
}
