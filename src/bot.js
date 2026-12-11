import {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  makeWASocket,
  useMultiFileAuthState,
  delay
} from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import pino from 'pino'
import qrcode from 'qrcode-terminal'
import { settings } from './config.js'
import { logger } from './logger.js'
import { registry } from './registry.js'
import { createHandler } from './handler.js'
import { invalidateGroupCache } from './utils/permissions.js'

const handler = createHandler()
const baileysLogger = pino({ level: 'silent' })

let sock = null
let starting = false
let manualStop = false
let reconnectTimer = null
let reconnectAttempts = 0
let pairingRequested = false

const authMode = () => {
  const value = String(settings.get('bot.auth', 'pairing')).toLowerCase()
  if (['qr', 'qrcode'].includes(value)) return 'qr'
  return 'pairing'
}

const scheduleReconnect = (delayMs, reason) => {
  if (manualStop) return
  if (reconnectTimer) clearTimeout(reconnectTimer)
  logger.warn(`Reconnecting in ${Math.round(delayMs / 1000)}s (${reason})`)
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null
    startBot().catch((error) => logger.error('Reconnect failed:', error))
  }, delayMs)
}

const handleConnectionUpdate = async (update) => {
  const { connection, lastDisconnect, qr } = update

  if (qr) {
    const mode = authMode()
    if (mode === 'qr') {
      logger.info('Scan this QR code with WhatsApp → Linked devices')
      qrcode.generate(qr, { small: true })
    } else if (!sock?.authState?.creds?.registered && !pairingRequested) {
      pairingRequested = true
      const ownerNumber = settings.getOwnerNumbers()[0]
      if (!ownerNumber) {
        logger.error('OWNER_NUMBER is not set. Falling back to QR login.')
        qrcode.generate(qr, { small: true })
        return
      }
      try {
        await delay(1500)
        const code = await sock.requestPairingCode(ownerNumber)
        logger.info(`Pairing code for +${ownerNumber}: ${code}`)
        console.log('\n┌────────────────────────────────────────────┐')
        console.log(`│  PAIRING CODE: ${String(code).padEnd(28)}│`)
        console.log('│  WhatsApp → Linked devices → Link with code │')
        console.log('└────────────────────────────────────────────┘\n')
      } catch (error) {
        logger.error('Could not request pairing code:', error.message)
        logger.info('Falling back to QR login.')
        qrcode.generate(qr, { small: true })
      }
    }
  }

  if (connection === 'connecting') {
    logger.info('Connecting to WhatsApp...')
  }

  if (connection === 'open') {
    reconnectAttempts = 0
    pairingRequested = false
    registry.botReady = true
    registry.sock = sock
    registry.botJid = sock.user?.id || ''
    registry.startedAt = registry.startedAt || Date.now()
    const number = sock.user?.id?.split(':')[0] || 'unknown'
    const name = sock.user?.name || number
    const unique = new Set(registry.commands.values()).size
    logger.info(`Connected as ${name} (${number})`)
    logger.info(
      `Mode: ${settings.isPrivate() ? 'private' : 'public'} | Prefix: ${settings.getPrefixes().join(', ') || 'none'} | Auth: ${authMode()} | Commands: ${unique}`
    )
  }

  if (connection === 'close') {
    registry.botReady = false
    pairingRequested = false
    const statusCode = new Boom(lastDisconnect?.error)?.output?.statusCode
    const reason =
      lastDisconnect?.error?.message ||
      new Boom(lastDisconnect?.error)?.output?.payload?.error ||
      'unknown'

    logger.warn(`Disconnected (code ${statusCode ?? '?'}): ${reason}`)

    if (manualStop) return

    switch (statusCode) {
      case DisconnectReason.loggedOut:
        logger.error('Session logged out. Delete the auth folder and restart to pair again.')
        process.exit(1)
        break
      case DisconnectReason.connectionReplaced:
        logger.error('Session replaced by another connection. Exiting.')
        process.exit(1)
        break
      case DisconnectReason.badSession:
        logger.error('Bad session. Delete the auth folder and pair again.')
        process.exit(1)
        break
      case DisconnectReason.multideviceMismatch:
        logger.error('Multi-device mismatch. Delete the auth folder and pair again.')
        process.exit(1)
        break
      case DisconnectReason.restartRequired:
        scheduleReconnect(1000, 'restart required')
        break
      case DisconnectReason.forbidden:
        logger.error('Connection forbidden by WhatsApp. Exiting.')
        process.exit(1)
        break
      case DisconnectReason.timedOut:
      case DisconnectReason.connectionClosed:
      case DisconnectReason.connectionLost:
      default:
        reconnectAttempts += 1
        scheduleReconnect(
          Math.min(5000 * Math.pow(2, Math.max(0, reconnectAttempts - 1)), 60_000),
          `attempt ${reconnectAttempts}`
        )
        break
    }
  }
}

export const startBot = async () => {
  if (starting) return sock
  starting = true
  manualStop = false

  try {
    const { state, saveCreds } = await useMultiFileAuthState(settings.paths().session)
    const mode = authMode()

    let version
    try {
      const latest = await fetchLatestBaileysVersion()
      version = latest?.version
      if (version) logger.info(`WhatsApp Web version: ${version.join('.')}`)
    } catch (error) {
      logger.warn('Could not fetch the latest WhatsApp Web version:', error.message)
    }

    const pinned = settings.get('bot.waVersion')
    if (Array.isArray(pinned) && pinned.length === 3 && pinned.every(Number.isFinite)) {
      version = pinned
      logger.info(`Using pinned WhatsApp Web version: ${version.join('.')}`)
    }

    sock = makeWASocket({
      ...(version ? { version } : {}),
      logger: baileysLogger,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, baileysLogger)
      },
      browser: Browsers.ubuntu('Chrome'),
      markOnlineOnConnect: Boolean(settings.get('bot.markOnline', true)),
      syncFullHistory: false,
      generateHighQualityLinkPreview: true,
      connectTimeoutMs: 60_000,
      defaultQueryTimeoutMs: 60_000,
      retryRequestDelayMs: 2000,
      shouldIgnoreJid: (jid) =>
        jid === 'status@broadcast' ||
        Boolean(jid?.endsWith('@broadcast')) ||
        Boolean(jid?.endsWith('@newsletter'))
    })

    registry.sock = sock
    logger.info(`Auth mode: ${mode}`)

    sock.ev.on('creds.update', saveCreds)
    sock.ev.on('connection.update', (update) => {
      handleConnectionUpdate(update).catch((error) => logger.error('Connection update failed:', error))
    })
    sock.ev.on('messages.upsert', ({ messages, type }) => {
      handler.handleMessages(messages, type, sock).catch((error) =>
        logger.error('messages.upsert handler failed:', error)
      )
    })
    sock.ev.on('group-participants.update', (update) => {
      handler.handleGroupParticipants(update, sock).catch((error) =>
        logger.error('group-participants handler failed:', error)
      )
    })
    sock.ev.on('groups.update', (updates) => {
      for (const update of updates || []) {
        if (update.id) invalidateGroupCache(update.id)
      }
    })
    sock.ev.on('call', (calls) => {
      handler.handleCalls(calls, sock).catch((error) => logger.error('call handler failed:', error))
    })
    sock.ev.on('error', (error) => logger.error('Socket error:', error))

    return sock
  } catch (error) {
    logger.error('Failed to start the bot:', error)
    reconnectAttempts += 1
    scheduleReconnect(Math.min(5000 * reconnectAttempts, 60_000), 'startup failure')
    return null
  } finally {
    starting = false
  }
}

export const getSock = () => sock

export const stopBot = async (reason = 'Shutdown requested') => {
  manualStop = true
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }
  registry.botReady = false
  try {
    await sock?.end(new Error(reason))
  } catch {
    // ignore
  }
  sock = null
  registry.sock = null
}

export default startBot
