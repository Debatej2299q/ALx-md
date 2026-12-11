import { settings } from '../config.js'
import { normalizeJid, phoneFromJid, isPnJid, isLidJid } from './message.js'

const groupCache = new Map()
const GROUP_CACHE_TTL = 60_000

export const getGroupMetadata = async (sock, jid, force = false) => {
  if (!jid) throw new Error('No group JID provided')
  const cached = groupCache.get(jid)
  const now = Date.now()
  if (!force && cached && cached.expires > now) return cached.data
  const data = await sock.groupMetadata(jid)
  groupCache.set(jid, { data, expires: now + GROUP_CACHE_TTL })
  return data
}

export const invalidateGroupCache = (jid) => {
  if (jid) groupCache.delete(jid)
}

export const findParticipant = (metadata, user) => {
  if (!metadata?.participants) return null
  const jids = new Set()
  const phones = new Set()

  const add = (jid) => {
    if (!jid) return
    const normalized = normalizeJid(jid)
    if (normalized) jids.add(normalized)
    if (isPnJid(jid)) {
      const phone = phoneFromJid(jid)
      if (phone) phones.add(phone)
    }
  }

  if (typeof user === 'string') {
    add(user)
  } else if (user && typeof user === 'object') {
    add(user.jid)
    add(user.pnJid)
    add(user.lidJid)
    if (user.phone) phones.add(String(user.phone))
  }

  return (
    metadata.participants.find((participant) => {
      const candidates = [participant.id, participant.lid, participant.phoneNumber].filter(Boolean)
      return candidates.some((candidate) => {
        if (jids.has(normalizeJid(candidate))) return true
        if (isPnJid(candidate) && phones.has(phoneFromJid(candidate))) return true
        return false
      })
    }) || null
  )
}

export const isGroupAdmin = (metadata, user) => {
  const participant = findParticipant(metadata, user)
  return Boolean(participant?.admin === 'admin' || participant?.admin === 'superadmin' || participant?.isAdmin || participant?.isSuperAdmin)
}

export const botJids = (sock) =>
  [sock?.user?.id, sock?.user?.lid, sock?.user?.phoneNumber]
    .filter(Boolean)
    .map(normalizeJid)

export const sameAsBot = (sock, jid) => {
  if (!jid) return false
  const target = normalizeJid(jid)
  const phone = isPnJid(jid) ? phoneFromJid(jid) : ''
  return botJids(sock).some((botJid) => {
    if (botJid === target) return true
    return Boolean(phone && isPnJid(botJid) && phoneFromJid(botJid) === phone)
  })
}

export const isBotAdmin = (metadata, sock) => {
  const bot = findParticipant(metadata, {
    jid: sock?.user?.id,
    pnJid: sock?.user?.phoneNumber || (isPnJid(sock?.user?.id) ? sock.user.id : ''),
    lidJid: sock?.user?.lid || (isLidJid(sock?.user?.id) ? sock.user.id : ''),
    phone: isPnJid(sock?.user?.phoneNumber) ? phoneFromJid(sock.user.phoneNumber) : phoneFromJid(sock?.user?.id)
  })
  return Boolean(bot?.admin === 'admin' || bot?.admin === 'superadmin' || bot?.isAdmin || bot?.isSuperAdmin)
}

export const resolveParticipant = (metadata, user) => {
  const participant = findParticipant(metadata, user)
  return participant?.id || (typeof user === 'string' ? normalizeJid(user) : '')
}

export const isOwner = ({ m, sender, sock }) => {
  if (m?.key?.fromMe) return true
  const owners = settings.getOwnerNumbers()
  if (!owners.length) return false
  const phones = [sender?.phone, sender?.pnJid && phoneFromJid(sender.pnJid)]
    .filter(Boolean)
    .map(String)
  if (phones.some((phone) => owners.includes(phone))) return true
  const jids = [sender?.jid, sender?.pnJid, sender?.lidJid].filter(Boolean).map(normalizeJid)
  const ownerJids = owners.map((number) => `${number}@s.whatsapp.net`)
  return jids.some((jid) => ownerJids.includes(jid))
}
