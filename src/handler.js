import { settings } from './config.js'
import { logger } from './logger.js'
import { registry } from './registry.js'
import { db } from './database.js'
import {
  extractText,
  getMessageType,
  getSender,
  getMentioned,
  parseCommand,
  renderTemplate,
  normalizeJid,
  isGroupJid,
  phoneFromJid
} from './utils/message.js'
import {
  getGroupMetadata,
  invalidateGroupCache,
  isBotAdmin,
  isGroupAdmin,
  isOwner,
  resolveParticipant,
  sameAsBot
} from './utils/permissions.js'
import { getMedia, downloadMedia, mediaFileName, mediaMime, mediaToMessage } from './utils/media.js'
import { sleep, runtime, mention, formatNumber } from './utils/format.js'
import * as format from './utils/format.js'
import { resolveTarget, targetLabel } from './utils/target.js'
import {
  buildWelcomeBack,
  collectAfkNotices,
  consumeAfkReturn
} from './utils/afk.js'

const COMMAND_TIMEOUT = 5 * 60 * 1000
const LINK_RE =
  /(https?:\/\/|www\.|chat\.whatsapp\.com\/|wa\.me\/|t\.me\/|bit\.ly\/|tinyurl\.com\/|youtu\.be\/|youtube\.com\/|instagram\.com\/|tiktok\.com\/)/i

const cooldowns = new Map()
setInterval(() => {
  const now = Date.now()
  for (const [key, expires] of cooldowns.entries()) {
    if (expires <= now) cooldowns.delete(key)
  }
}, 10 * 60 * 1000).unref?.()

const normalizeContent = (content) => {
  if (typeof content === 'string') return { text: content }
  return content
}

const withTimeout = (promise, ms, label = 'Command') =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`)), ms).unref?.()
    )
  ])

const safeReact = async (sock, jid, key, emoji) => {
  try {
    await sock.sendMessage(jid, { react: { text: emoji, key } })
  } catch {
    // Reactions are best effort only.
  }
}

const buildContext = ({ m, sock, command, parsed, jid, isGroup, sender, owner, metaLoader }) => {
  const context = {
    m,
    sock,
    message: m,
    command,
    commands: registry.commands,
    registry,
    settings,
    config: settings,
    db,
    format,
    logger,
    jid,
    isGroup,
    isSelf: Boolean(m.key.fromMe),
    isOwner: owner,
    sender,
    senderJid: sender.jid,
    senderNum: sender.phone,
    senderName: m.pushName || '',
    pushName: m.pushName || '',
    prefix: parsed.prefix,
    cmdName: command.info.name,
    args: parsed.args,
    text: parsed.raw,
    raw: parsed.raw,
    chatName: '',
    async reply(content, options = {}) {
      return sock.sendMessage(jid, normalizeContent(content), { quoted: m, ...options })
    },
    async send(content, options = {}) {
      return sock.sendMessage(jid, normalizeContent(content), options)
    },
    async react(emoji) {
      return safeReact(sock, jid, m.key, emoji)
    },
    async edit(text) {
      return sock.sendMessage(jid, { text: String(text), edit: m.key })
    },
    async groupMetadata(force = false) {
      return metaLoader(force)
    },
    async getGroupMetadata(force = false) {
      return metaLoader(force)
    },
    async isGroupAdmin(userJid = sender.jid) {
      const metadata = await metaLoader()
      return isGroupAdmin(metadata, userJid)
    },
    async isBotAdmin() {
      const metadata = await metaLoader()
      return isBotAdmin(metadata, sock)
    },
    getMedia: () => getMedia(m),
    async download() {
      const media = getMedia(m)
      if (!media) throw new Error('No image, video, audio, sticker or document found')
      return { media, buffer: await downloadMedia(media), fileName: mediaFileName(media), mimetype: mediaMime(media) }
    },
    mediaToMessage,
    async reload() {
      return registry.reload ? registry.reload() : null
    },
    uptime: () => process.uptime(),
    formatRuntime: runtime,
    formatNumber,
    resolveTarget,
    targetLabel,
    async invalidateGroup() {
      if (jid) invalidateGroupCache(jid)
    }
  }
  return context
}

const checkAntilink = async ({ m, sock, jid, text, sender, owner, command }) => {
  if (!jid?.endsWith('@g.us')) return false
  if (owner || command) return false
  const group = db.getGroup(jid)
  if (!group.antilink) return false
  if (!LINK_RE.test(text)) return false

  let metadata
  try {
    metadata = await getGroupMetadata(sock, jid)
  } catch {
    return false
  }
  if (isGroupAdmin(metadata, sender)) return false

  const targetJid = resolveParticipant(metadata, sender) || sender.jid
  if (!targetJid) return false

  const botIsAdmin = isBotAdmin(metadata, sock)
  if (botIsAdmin) {
    try {
      await sock.sendMessage(jid, { delete: m.key })
    } catch (error) {
      logger.debug('Antilink delete failed:', error.message)
    }
  }

  const warnLimit = Math.max(1, Number(settings.get('features.warnLimit', 3)) || 3)
  const count = db.addWarn(jid, targetJid, 'antilink')
  const label = mention(targetJid)

  if (count >= warnLimit && botIsAdmin) {
    try {
      await sock.groupParticipantsUpdate(jid, [targetJid], 'remove')
      db.resetWarn(jid, targetJid)
      await sock.sendMessage(jid, {
        text: `🚫 ${label} was removed after ${warnLimit} link warnings.`,
        mentions: [targetJid]
      })
    } catch (error) {
      logger.warn('Antilink kick failed:', error.message)
      await sock.sendMessage(jid, {
        text: `⚠️ ${label} reached ${count}/${warnLimit} warnings, but I could not remove them.`,
        mentions: [targetJid]
      })
    }
  } else {
    await sock.sendMessage(jid, {
      text: `⚠️ Links are not allowed in this group.\n${label} warning: *${count}/${warnLimit}*`,
      mentions: [targetJid]
    })
  }
  return true
}

const handleMessage = async (m, sock) => {
  if (!m?.message) return
  if (m.isGroupStatus) return

  const jid = m.key?.remoteJid || ''
  if (!jid) return
  if (jid === 'status@broadcast' || jid.endsWith('@broadcast') || jid.endsWith('@newsletter')) return

  db.incrementMessages()

  if (settings.get('features.autoRead', false)) {
    try {
      await sock.readMessages([m.key])
    } catch {
      // ignore
    }
  }

  const sender = getSender(m, sock.user?.id)
  const messageType = getMessageType(m)
  const text = extractText(m)
  const prefixes = settings.getPrefixes()
  const parsed = prefixes.length && text ? parseCommand(text, prefixes) : null
  const command = parsed ? registry.commands.get(parsed.cmdName) : null
  const isAfkCommand = command?.info?.name === 'afk'

  // Passive AFK handling runs for every incoming message, command or not.
  // It works in both private chats and groups.
  const afkReturn = consumeAfkReturn({
    m,
    sender,
    messageType,
    skip: isAfkCommand
  })
  if (afkReturn && !parsed) {
    try {
      await sock.sendMessage(
        jid,
        { text: buildWelcomeBack(afkReturn, m.pushName) },
        { quoted: m }
      )
    } catch (error) {
      logger.debug(`AFK welcome failed: ${error.message}`)
    }
  }

  if (!parsed) {
    const notices = collectAfkNotices({ m, sender, chatJid: jid })
    if (notices.length) {
      try {
        await sock.sendMessage(jid, { text: notices.join('\n\n') }, { quoted: m })
      } catch (error) {
        logger.debug(`AFK notice failed: ${error.message}`)
      }
    }
  }

  if (!['text', 'image', 'video', 'document', 'audio', 'viewonce'].includes(messageType)) return
  if (!text) return
  if (!prefixes.length) return
  if (!parsed) return

  if (!command) {
    logger.debug(`Unknown command: ${parsed.cmdName}`)
    return
  }

  const owner = isOwner({ m, sender, sock })
  const privateMode = settings.isPrivate()

  if (privateMode && !owner) return

  const isGroup = isGroupJid(jid)
  let metaPromise = null
  const metaLoader = (force = false) => {
    if (!isGroup) return Promise.reject(new Error('Not a group'))
    if (!metaPromise || force) metaPromise = getGroupMetadata(sock, jid, force)
    return metaPromise
  }

  const antilinkHandled = await checkAntilink({
    m,
    sock,
    jid,
    text,
    sender,
    owner,
    command
  })
  if (antilinkHandled) return

  const info = command.info

  if (info.ownerOnly && !owner) {
    await sock.sendMessage(jid, { text: '🔒 This command is restricted to the bot owner.' }, { quoted: m })
    return
  }

  if (info.groupOnly && !isGroup) {
    await sock.sendMessage(jid, { text: '👥 This command can only be used in a group.' }, { quoted: m })
    return
  }

  if (info.botAdmin && !isGroup) {
    await sock.sendMessage(jid, { text: '👥 This command can only be used in a group.' }, { quoted: m })
    return
  }

  if (info.adminOnly && !owner) {
    if (!isGroup) {
      await sock.sendMessage(jid, { text: '👥 This command can only be used in a group.' }, { quoted: m })
      return
    }
    try {
      const metadata = await metaLoader()
      if (!isGroupAdmin(metadata, sender)) {
        await sock.sendMessage(jid, { text: '🛡️ You need to be a group admin to use this command.' }, { quoted: m })
        return
      }
    } catch {
      await sock.sendMessage(jid, { text: '❌ I could not read this group’s details.' }, { quoted: m })
      return
    }
  }

  if (info.botAdmin) {
    try {
      const metadata = await metaLoader()
      if (!isBotAdmin(metadata, sock)) {
        await sock.sendMessage(jid, { text: '🤖 I need to be a group admin to do that.' }, { quoted: m })
        return
      }
    } catch {
      await sock.sendMessage(jid, { text: '❌ I could not verify my group permissions.' }, { quoted: m })
      return
    }
  }

  const cooldownMs = Math.max(0, Number(info.cooldown ?? settings.get('limits.cooldown', 3000)) || 0)
  if (!owner && cooldownMs > 0) {
    const key = `${sender.jid}:${info.name}`
    const now = Date.now()
    const expires = cooldowns.get(key) || 0
    if (expires > now) {
      logger.debug(`Cooldown: ${info.name} for ${sender.jid}`)
      return
    }
    cooldowns.set(key, now + cooldownMs)
  }

  const context = buildContext({
    m,
    sock,
    command,
    parsed,
    jid,
    isGroup,
    sender,
    owner,
    metaLoader
  })

  if (isGroup) {
    try {
      const metadata = await metaLoader()
      context.chatName = metadata?.subject || ''
    } catch {
      context.chatName = ''
    }
  }

  const argPreview = parsed.args.join(', ') || '-'
  logger.info(
    `→ ${info.name} | from ${sender.jid || 'unknown'} | ${isGroup ? 'group' : 'dm'} | args: ${argPreview}`
  )

  await safeReact(sock, jid, m.key, '⏳')

  if (settings.get('features.autoTyping', false)) {
    try {
      await sock.sendPresenceUpdate('composing', jid)
    } catch {
      // ignore
    }
  }

  try {
    const result = await withTimeout(
      Promise.resolve(command.execute(context)),
      COMMAND_TIMEOUT,
      `Command ${info.name}`
    )
    if (typeof result === 'string' && result.trim()) {
      await context.reply(result.trim())
    }
    db.incrementCommand(info.name)
    await safeReact(sock, jid, m.key, '✅')
    logger.info(`✓ ${info.name} completed`)
  } catch (error) {
    logger.error(`✗ ${info.name} failed:`, error)
    await safeReact(sock, jid, m.key, '❌')
    const message =
      error?.message && error.message.length < 300 ? error.message : 'Unexpected error. Check the logs.'
    try {
      await context.reply(`❌ *${info.name}* failed\n${message}`)
    } catch {
      // ignore
    }
  } finally {
    if (settings.get('features.autoTyping', false)) {
      try {
        await sock.sendPresenceUpdate('paused', jid)
      } catch {
        // ignore
      }
    }
  }
}

export const handleMessages = async (messages, type, sock) => {
  if (type !== 'notify') return
  if (!registry.botReady) return
  for (const message of messages) {
    try {
      await handleMessage(message, sock)
    } catch (error) {
      logger.error('Message handler error:', error)
    }
  }
}

export const handleGroupParticipants = async (update, sock) => {
  const { id, participants = [], action } = update || {}
  if (!id || !id.endsWith('@g.us')) return
  if (!['add', 'remove'].includes(action)) {
    invalidateGroupCache(id)
    return
  }

  invalidateGroupCache(id)

  let metadata
  try {
    metadata = await getGroupMetadata(sock, id, true)
  } catch (error) {
    logger.debug('Could not fetch group metadata for welcome:', error.message)
    return
  }

  const group = db.getGroup(id)
  const targets = participants.map((participant) =>
    typeof participant === 'string' ? participant : participant?.id
  ).filter(Boolean)
  if (!targets.length) return

  const enabled = action === 'add' ? group.welcome : group.goodbye
  if (!enabled) return

  const template = action === 'add' ? group.welcomeText : group.goodbyeText
  const text = targets.map((target) =>
    renderTemplate(template, {
      user: mention(target),
      group: metadata.subject || 'this group',
      count: metadata.participants?.length || 0,
      desc: metadata.desc || ''
    })
  ).join('\n\n')

  try {
    await sock.sendMessage(id, { text, mentions: targets })
  } catch (error) {
    logger.warn('Welcome/goodbye message failed:', error.message)
  }
}

export const handleCalls = async (calls, sock) => {
  if (!settings.get('features.rejectCalls', false)) return
  for (const call of calls || []) {
    try {
      await sock.rejectCall(call.id, call.from)
    } catch (error) {
      logger.debug('Call reject failed:', error.message)
    }
  }
}

export const createHandler = () => ({
  handleMessages,
  handleGroupParticipants,
  handleCalls
})

export default createHandler
