const WRAPPER_KEYS = [
  'ephemeralMessage',
  'viewOnceMessage',
  'viewOnceMessageV2',
  'viewOnceMessageV2Extension',
  'documentWithCaptionMessage',
  'editedMessage'
]

export const unwrapMessage = (message) => {
  let current = message
  let guard = 0
  while (current && guard < 8) {
    const wrapper = WRAPPER_KEYS.find((key) => current?.[key]?.message)
    if (!wrapper) break
    current = current[wrapper].message
    guard += 1
  }
  return current || {}
}

export const getContent = (m) => unwrapMessage(m?.message)

export const getContentType = (message) => {
  const content = unwrapMessage(message)
  return Object.keys(content || {}).find(
    (key) => key !== 'messageContextInfo' && content[key] !== null && content[key] !== undefined
  )
}

export const getMessageType = (m) => {
  const type = getContentType(m?.message)
  if (!type) return 'unknown'
  const map = {
    conversation: 'text',
    extendedTextMessage: 'text',
    imageMessage: 'image',
    videoMessage: 'video',
    audioMessage: 'audio',
    stickerMessage: 'sticker',
    documentMessage: 'document',
    reactionMessage: 'reaction',
    pollCreationMessage: 'poll',
    pollCreationMessageV2: 'poll',
    pollCreationMessageV3: 'poll',
    pollUpdateMessage: 'poll',
    protocolMessage: 'protocol',
    ephemeralMessage: 'ephemeral',
    viewOnceMessage: 'viewonce',
    viewOnceMessageV2: 'viewonce',
    viewOnceMessageV2Extension: 'viewonce',
    buttonsResponseMessage: 'button',
    listResponseMessage: 'list',
    templateButtonReplyMessage: 'button',
    contactMessage: 'contact',
    contactsArrayMessage: 'contact',
    locationMessage: 'location',
    liveLocationMessage: 'location'
  }
  return map[type] || type.replace(/Message$/, '')
}

export const extractText = (m) => {
  const content = getContent(m)
  if (!content) return ''
  const candidates = [
    content.conversation,
    content.extendedTextMessage?.text,
    content.imageMessage?.caption,
    content.videoMessage?.caption,
    content.documentMessage?.caption,
    content.buttonsResponseMessage?.selectedDisplayText,
    content.listResponseMessage?.title,
    content.templateButtonReplyMessage?.selectedDisplayText,
    content.pollCreationMessage?.name
  ]
  return String(candidates.find((value) => typeof value === 'string' && value.trim()) || '').trim()
}

export const extractQuotedText = (m) => {
  const quoted = getQuotedMessage(m)
  if (!quoted) return ''
  const content = unwrapMessage(quoted)
  return String(
    content.conversation ||
      content.extendedTextMessage?.text ||
      content.imageMessage?.caption ||
      content.videoMessage?.caption ||
      content.documentMessage?.caption ||
      ''
  ).trim()
}

export const normalizeJid = (jid = '') => {
  if (!jid) return ''
  const [user, server] = String(jid).split('@')
  if (!server) return String(jid).split(':')[0]
  return `${user.split(':')[0]}@${server}`
}

export const phoneFromJid = (jid = '') => String(jid).split('@')[0].split(':')[0].replace(/\D/g, '')

export const isPnJid = (jid = '') => String(jid).endsWith('@s.whatsapp.net')
export const isLidJid = (jid = '') => String(jid).endsWith('@lid')
export const isGroupJid = (jid = '') => String(jid).endsWith('@g.us')

export const sameUser = (a, b) => {
  if (!a || !b) return false
  const jidA = normalizeJid(a)
  const jidB = normalizeJid(b)
  if (jidA === jidB) return true
  const phoneA = phoneFromJid(a)
  const phoneB = phoneFromJid(b)
  return Boolean(phoneA && phoneB && phoneA === phoneB && (isPnJid(a) || isPnJid(b)))
}

export const getSender = (m, selfJid = '') => {
  const remoteJid = m?.key?.remoteJid || ''
  const fromMe = Boolean(m?.key?.fromMe)
  const isGroup = isGroupJid(remoteJid)
  const candidates = [
    m?.key?.participantAlt,
    m?.key?.participant,
    m?.key?.remoteJidAlt,
    m?.key?.remoteJid
  ].filter(Boolean)

  let jid = normalizeJid(m?.key?.participant || remoteJid)
  if (fromMe && selfJid) jid = normalizeJid(selfJid)

  const selfCandidates = fromMe && selfJid ? [selfJid] : []
  const pnCandidates = [...selfCandidates, ...candidates].filter((value) => isPnJid(value))
  const lidCandidates = [...selfCandidates, ...candidates].filter((value) => isLidJid(value))
  const pnJid = normalizeJid(pnCandidates[0] || (isPnJid(jid) ? jid : ''))
  const lidJid = normalizeJid(lidCandidates[0] || (isLidJid(jid) ? jid : ''))
  const phone = phoneFromJid(pnJid || (isPnJid(jid) ? jid : ''))

  return {
    jid,
    pnJid,
    lidJid,
    phone,
    isGroup,
    fromMe,
    remoteJid
  }
}

export const getContextInfo = (m) => {
  const content = getContent(m)
  for (const value of Object.values(content || {})) {
    if (value && typeof value === 'object' && value.contextInfo) return value.contextInfo
  }
  return null
}

export const getQuotedMessage = (m) => getContextInfo(m)?.quotedMessage || null

export const getMentioned = (m) => {
  const mentioned = getContextInfo(m)?.mentionedJid
  return Array.isArray(mentioned) ? mentioned.map(normalizeJid).filter(Boolean) : []
}

export const getQuotedParticipant = (m) => normalizeJid(getContextInfo(m)?.participant || '')

export const isViewOnceMessage = (m) => {
  const message = m?.message || {}
  if (
    message.viewOnceMessage ||
    message.viewOnceMessageV2 ||
    message.viewOnceMessageV2Extension
  ) {
    return true
  }
  const quoted = getQuotedMessage(m)
  return Boolean(
    quoted?.viewOnceMessage ||
      quoted?.viewOnceMessageV2 ||
      quoted?.viewOnceMessageV2Extension
  )
}

export const parseCommand = (text, prefixes = []) => {
  const value = String(text || '')
  const sorted = [...prefixes].sort((a, b) => b.length - a.length)
  for (const prefix of sorted) {
    if (!prefix || !value.startsWith(prefix)) continue
    const rest = value.slice(prefix.length).trimStart()
    if (!rest) continue
    const match = rest.match(/^(\S+)(?:\s+([\s\S]*))?$/)
    if (!match) continue
    const cmdName = match[1].toLowerCase()
    const raw = (match[2] || '').trim()
    const args = raw ? raw.split(/\s+/) : []
    return { prefix, cmdName, args, raw }
  }
  return null
}

export const commandish = (text, prefixes = []) => Boolean(parseCommand(text, prefixes))

export const renderTemplate = (template, variables = {}) =>
  String(template || '').replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(variables, key) ? String(variables[key]) : match
  )
