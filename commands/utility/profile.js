import { getMentioned, getQuotedParticipant, normalizeJid, phoneFromJid } from '../../src/utils/message.js'
import { mention } from '../../src/utils/format.js'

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
    name: 'profile',
    alias: ['me', 'userinfo', 'whois'],
    desc: 'Show a user profile picture and bio',
    usage: '{prefix}profile [@user]',
    example: '{prefix}profile @user'
  },

  async execute(ctx) {
    const target = getTarget(ctx)
    const clean = String(target).split('@')[0]

    let picture = ''
    try {
      picture = (await ctx.sock.profilePictureUrl(target, 'image')) || ''
    } catch {
      picture = ''
    }

    let bio = 'No bio set'
    try {
      const statuses = await ctx.sock.fetchStatus(target)
      bio = statuses?.[0]?.status || 'No bio set'
    } catch {
      bio = 'No bio set'
    }

    const text = [
      '╭━━━〔 USER PROFILE 〕━━━⬣',
      `┃ ✦ User : ${mention(target)}`,
      `┃ ✦ Number : ${clean}`,
      `┃ ✦ Bio : ${bio}`,
      `┃ ✦ Chat : ${ctx.isGroup ? 'group' : 'direct'}`,
      '╰━━━━━━━━━━━━━━⬣'
    ].join('\n')

    if (picture) {
      return ctx.send({ image: { url: picture }, caption: text, mentions: [target] })
    }
    return ctx.reply(text, { mentions: [target] })
  }
}
