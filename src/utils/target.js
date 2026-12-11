import { getMentioned, getQuotedParticipant, normalizeJid, phoneFromJid, isPnJid } from './message.js'

export const resolveTarget = (ctx, argIndex = 0) => {
  const mentioned = getMentioned(ctx.m)
  if (mentioned.length) return mentioned[0]

  const quoted = getQuotedParticipant(ctx.m)
  if (quoted) return quoted

  const raw = ctx.args?.[argIndex]
  if (!raw) return ''

  if (raw.includes('@')) return normalizeJid(raw)
  const digits = phoneFromJid(raw)
  if (!digits) return ''
  return `${digits}@s.whatsapp.net`
}

export const targetLabel = (jid, metadata = null) => {
  if (!jid) return 'unknown'
  if (metadata?.participants) {
    const participant = metadata.participants.find((item) =>
      [item.id, item.lid, item.phoneNumber].filter(Boolean).some((value) => normalizeJid(value) === normalizeJid(jid))
    )
    if (participant?.phoneNumber) return `+${phoneFromJid(participant.phoneNumber)}`
  }
  return isPnJid(jid) ? `+${phoneFromJid(jid)}` : `@${normalizeJid(jid).split('@')[0]}`
}

export const parsePiped = (text = '') =>
  String(text)
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean)
