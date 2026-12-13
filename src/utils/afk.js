import { db } from '../database.js'
import { getMentioned, getQuotedParticipant, phoneFromJid } from './message.js'
import { runtime } from './format.js'

const NOTICE_COOLDOWN_MS = 60_000
const noticeCooldowns = new Map()

setInterval(() => {
  const now = Date.now()
  for (const [key, expires] of noticeCooldowns) {
    if (expires <= now) noticeCooldowns.delete(key)
  }
}, 10 * 60 * 1000).unref?.()

export const afkKeys = (sender = {}) =>
  [...new Set([sender.jid, sender.pnJid, sender.lidJid].filter(Boolean))]

export const formatAfkDuration = (since, now = Date.now()) => {
  const start = Date.parse(since)
  if (!Number.isFinite(start)) return 'a while'
  return runtime(Math.max(0, (now - start) / 1000))
}

const cleanReason = (reason) =>
  String(reason ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180)

const cleanName = (name) =>
  String(name ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60)

export const setAfkStatus = (sender, reason = '', name = '') => {
  const now = new Date().toISOString()
  const record = {
    reason: cleanReason(reason) || 'AFK',
    since: now,
    updatedAt: now,
    name: cleanName(name)
  }
  db.setAfk(afkKeys(sender), record)
  return record
}

export const getAfkStatus = (sender) => db.getAfk(afkKeys(sender))

export const clearAfkStatus = (sender) => db.clearAfk(afkKeys(sender))

/**
 * Clears an AFK record when its owner sends a message. Returns the removed
 * record so the handler can optionally welcome them back.
 */
export const consumeAfkReturn = ({ m, sender, messageType, skip = false }) => {
  if (skip || m?.key?.fromMe) return null
  if (messageType === 'protocol') return null
  const record = getAfkStatus(sender)
  if (!record) return null
  clearAfkStatus(sender)
  return record
}

export const buildWelcomeBack = (record, fallbackName = '') => {
  const name = record?.name || cleanName(fallbackName)
  return `👋 Welcome back${name ? `, *${name}*` : ''}! You were AFK for ${formatAfkDuration(record?.since)}.`
}

export const afkTargets = (m, sender = {}) => {
  const own = new Set(afkKeys(sender))
  const candidates = [...getMentioned(m), getQuotedParticipant(m)]
    .filter(Boolean)
    .map(String)
  return [...new Set(candidates)].filter((jid) => !own.has(jid))
}

const noticeKey = (chatJid, target) => `${chatJid}:${target}`

const onCooldown = (chatJid, target) =>
  (noticeCooldowns.get(noticeKey(chatJid, target)) || 0) > Date.now()

const markNotice = (chatJid, target) => {
  noticeCooldowns.set(noticeKey(chatJid, target), Date.now() + NOTICE_COOLDOWN_MS)
}

/**
 * Builds AFK notices for mentioned or quoted users. Each user is announced at
 * most once per chat per minute to avoid spamming a group.
 */
export const collectAfkNotices = ({ m, sender, chatJid }) => {
  if (m?.key?.fromMe) return []

  const notices = []
  for (const target of afkTargets(m, sender)) {
    if (onCooldown(chatJid, target)) continue
    const record = db.getAfk(target)
    if (!record) continue

    markNotice(chatJid, target)
    const name = record.name || phoneFromJid(target) || 'This user'
    const reason = record.reason && record.reason !== 'AFK' ? `\n📝 ${record.reason}` : ''
    notices.push(
      `😴 *${name}* is currently AFK.${reason}\n⏱️ Away for ${formatAfkDuration(record.since)}.`
    )
  }
  return notices
}

export default {
  afkKeys,
  formatAfkDuration,
  setAfkStatus,
  getAfkStatus,
  clearAfkStatus,
  consumeAfkReturn,
  buildWelcomeBack,
  afkTargets,
  collectAfkNotices
}
