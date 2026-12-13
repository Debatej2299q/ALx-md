import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import ffmpegPath from 'ffmpeg-static'
import { Sticker, StickerTypes, setFfmpegPath } from 'wa-sticker-formatter'
import { proto } from '@whiskeysockets/baileys'

if (ffmpegPath) setFfmpegPath(ffmpegPath)

// Baileys ships upload paths for chat media only, so sticker packs need their
// own endpoints. The map is read at upload time, which means registering the
// keys once is enough for sock.waUploadToServer to route correctly. The import
// is lazy and guarded so a future Baileys layout change cannot stop the bot
// from booting — the pack command simply falls back to normal stickers.
let mediaPathsPatched = false
const patchMediaPaths = async () => {
  if (mediaPathsPatched) return true
  try {
    const { MEDIA_PATH_MAP } = await import('@whiskeysockets/baileys/lib/Defaults/index.js')
    MEDIA_PATH_MAP['sticker-pack'] ??= '/mms/sticker-pack'
    MEDIA_PATH_MAP['thumbnail-sticker-pack'] ??= '/mms/thumbnail-sticker-pack'
    mediaPathsPatched = true
  } catch {
    mediaPathsPatched = false
  }
  return mediaPathsPatched
}

export const MAX_PACK_STICKERS = 30
export const MIN_PACK_STICKERS = 3

const PACK_HKDF = 'WhatsApp Sticker Pack Keys'
const THUMBNAIL_HKDF = 'WhatsApp Sticker Pack Thumbnail Keys'
const TRAY_FILE_NAME = 'tray.png'
const STICKER_MAX_BYTES = 100 * 1024
const TRAY_SIZE = 252

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest()

const isWebp = (buffer) =>
  Buffer.isBuffer(buffer) &&
  buffer.length > 12 &&
  buffer.toString('latin1', 0, 4) === 'RIFF' &&
  buffer.toString('latin1', 8, 12) === 'WEBP'

/* ------------------------------------------------------------------ *
 * Minimal ZIP writer (STORE only) — pack archives are not compressed
 * by WhatsApp either, and this keeps the dependency list unchanged.
 * ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const table = new Int32Array(256)
  for (let i = 0; i < 256; i++) {
    let value = i
    for (let bit = 0; bit < 8; bit++) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    }
    table[i] = value
  }
  return table
})()

const crc32 = (buffer) => {
  let crc = -1
  for (let i = 0; i < buffer.length; i++) {
    crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ buffer[i]) & 0xff]
  }
  return (crc ^ -1) >>> 0
}

const dosTimestamp = (date = new Date()) => ({
  time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
  date: ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
})

/**
 * Builds a ZIP archive with no compression. WhatsApp accepts it and it lets us
 * keep exact control over the entry names used by the pack message.
 * @param {{ name: string, data: Buffer }[]} entries
 * @returns {Buffer}
 */
export const createZip = (entries) => {
  const { time, date } = dosTimestamp()
  const localParts = []
  const centralParts = []
  let offset = 0

  for (const entry of entries) {
    const name = Buffer.from(entry.name, 'utf8')
    const data = entry.data
    const checksum = crc32(data)

    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4) // version needed
    local.writeUInt16LE(0, 6) // flags
    local.writeUInt16LE(0, 8) // stored
    local.writeUInt16LE(time, 10)
    local.writeUInt16LE(date, 12)
    local.writeUInt32LE(checksum, 14)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(name.length, 26)
    local.writeUInt16LE(0, 28)

    localParts.push(local, name, data)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4) // version made by
    central.writeUInt16LE(20, 6) // version needed
    central.writeUInt16LE(0, 8) // flags
    central.writeUInt16LE(0, 10) // stored
    central.writeUInt16LE(time, 12)
    central.writeUInt16LE(date, 14)
    central.writeUInt32LE(checksum, 16)
    central.writeUInt32LE(data.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt16LE(0, 30) // extra length
    central.writeUInt16LE(0, 32) // comment length
    central.writeUInt16LE(0, 34) // disk number
    central.writeUInt16LE(0, 36) // internal attributes
    central.writeUInt32LE(0, 38) // external attributes
    central.writeUInt32LE(offset, 42)

    centralParts.push(central, name)
    offset += local.length + name.length + data.length
  }

  const centralDirectory = Buffer.concat(centralParts)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(0, 4) // disk number
  end.writeUInt16LE(0, 6) // central directory disk
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(centralDirectory.length, 12)
  end.writeUInt32LE(offset, 16)
  end.writeUInt16LE(0, 20) // comment length

  return Buffer.concat([...localParts, centralDirectory, end])
}

/* ------------------------------------------------------------------ *
 * Media helpers
 * ------------------------------------------------------------------ */

const hkdfExpand = (mediaKey, info) =>
  Buffer.from(crypto.hkdfSync('sha256', mediaKey, Buffer.alloc(32), Buffer.from(info), 112))

const encryptMedia = (buffer, mediaKey, info) => {
  const expanded = hkdfExpand(mediaKey, info)
  const iv = expanded.subarray(0, 16)
  const cipherKey = expanded.subarray(16, 48)
  const macKey = expanded.subarray(48, 80)

  const cipher = crypto.createCipheriv('aes-256-cbc', cipherKey, iv)
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()])
  const mac = crypto.createHmac('sha256', macKey).update(iv).update(encrypted).digest().subarray(0, 10)

  return {
    encrypted: Buffer.concat([encrypted, mac]),
    fileSha256: sha256(buffer),
    fileEncSha256: sha256(Buffer.concat([encrypted, mac]))
  }
}

/**
 * Encrypts and uploads a buffer the same way WhatsApp Web does for sticker
 * pack media, returning the fields required by StickerPackMessage.
 */
const uploadMedia = async (sock, buffer, { mediaType, hkdf, mediaKey }) => {
  if (typeof sock?.waUploadToServer !== 'function') {
    throw new Error('This Baileys build does not expose waUploadToServer')
  }
  if (!(await patchMediaPaths())) {
    throw new Error('Sticker pack upload paths are unavailable in this Baileys build')
  }

  const key = mediaKey ?? crypto.randomBytes(32)
  const { encrypted, fileSha256, fileEncSha256 } = encryptMedia(buffer, key, hkdf)
  const tmpFile = path.join(os.tmpdir(), `alx-${mediaType}-${crypto.randomUUID()}.enc`)

  await fs.writeFile(tmpFile, encrypted)
  try {
    const result = await sock.waUploadToServer(tmpFile, {
      mediaType,
      fileEncSha256B64: fileEncSha256.toString('base64'),
      timeoutMs: 120_000
    })

    const directPath = result?.directPath || result?.direct_path
    if (!directPath) throw new Error('Media upload returned no direct path')

    return {
      mediaKey: key,
      fileLength: buffer.length,
      fileSha256,
      fileEncSha256,
      directPath
    }
  } finally {
    await fs.unlink(tmpFile).catch(() => {})
  }
}

/**
 * Converts an image into a 512×512 WebP sticker suitable for a pack.
 */
export const toPackSticker = async (buffer, { pack, author, quality = 80 } = {}) => {
  const sticker = new Sticker(buffer, {
    pack,
    author,
    type: StickerTypes.FULL,
    quality,
    maxSize: STICKER_MAX_BYTES
  })
  return sticker.build()
}

const buildTrayIcon = async (stickerBuffer) =>
  sharp(stickerBuffer)
    .resize(TRAY_SIZE, TRAY_SIZE, { fit: 'cover', position: 'centre' })
    .png({ compressionLevel: 9 })
    .toBuffer()

const buildThumbnail = async (stickerBuffer) =>
  sharp(stickerBuffer)
    .resize(TRAY_SIZE, TRAY_SIZE, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 80 })
    .toBuffer()

const safeName = (value, fallback, max = 60) => {
  const clean = String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  return (clean || fallback).slice(0, max)
}

/**
 * Builds a real WhatsApp sticker pack and sends it as a single
 * `stickerPackMessage` (the same message type WhatsApp clients use for
 * "add sticker pack"), instead of sending individual stickers.
 *
 * Pass `stickers` with ready 512×512 WebP buffers, or `images` with raw
 * pictures to convert here.
 *
 * @returns {Promise<{ stickerCount: number, failed: number, messageId?: string }>}
 */
export const sendStickerPack = async (
  sock,
  jid,
  {
    images = [],
    stickers: ready = [],
    name,
    publisher,
    description,
    quoted,
    logger,
    onSticker,
    messageId
  } = {}
) => {
  const packName = safeName(name, 'Sticker Pack')
  const packPublisher = safeName(publisher, 'ALx-MD')
  const packDescription = safeName(description || `Stickers for ${packName}`, `Stickers for ${packName}`, 120)

  const stickers = []
  let failed = 0

  // Ready stickers are used as-is when they are valid WebP within the size
  // limit; anything else is converted again so a pack never references bytes
  // that WhatsApp cannot decode.
  for (const sticker of ready.slice(0, MAX_PACK_STICKERS)) {
    if (isWebp(sticker) && sticker.length <= STICKER_MAX_BYTES) {
      stickers.push(sticker)
      continue
    }
    try {
      stickers.push(await toPackSticker(sticker, { pack: packName, author: packPublisher }))
    } catch (error) {
      failed += 1
      logger?.debug?.(`Sticker pack item failed: ${error.message}`)
    }
  }

  if (!stickers.length) {
    for (const image of images.slice(0, MAX_PACK_STICKERS)) {
      try {
        const webp = await toPackSticker(image, { pack: packName, author: packPublisher })
        if (!webp?.length) throw new Error('Empty sticker output')
        stickers.push(webp)
        onSticker?.(stickers.length)
      } catch (error) {
        failed += 1
        logger?.debug?.(`Sticker pack item failed: ${error.message}`)
      }
    }
  }

  if (!stickers.length) {
    throw new Error('Could not convert any image into a sticker')
  }

  const trayBuffer = await buildTrayIcon(stickers[0])
  const thumbnailBuffer = await buildThumbnail(stickers[0])

  const stickerEntries = stickers.map((buffer, index) => ({
    name: `sticker_${index + 1}.webp`,
    data: buffer
  }))

  const archive = createZip([...stickerEntries, { name: TRAY_FILE_NAME, data: trayBuffer }])

  const packUpload = await uploadMedia(sock, archive, {
    mediaType: 'sticker-pack',
    hkdf: PACK_HKDF
  })

  // The tray thumbnail shares the pack media key, exactly like WA Web does.
  const thumbUpload = await uploadMedia(sock, thumbnailBuffer, {
    mediaType: 'thumbnail-sticker-pack',
    hkdf: THUMBNAIL_HKDF,
    mediaKey: packUpload.mediaKey
  })

  const message = {
    messageContextInfo: {
      messageSecret: crypto.randomBytes(32)
    },
    stickerPackMessage: {
      stickerPackId: crypto.randomBytes(32).toString('hex'),
      name: packName,
      publisher: packPublisher,
      packDescription,
      stickers: stickerEntries.map((entry) => ({
        fileName: entry.name,
        isAnimated: false,
        emojis: ['✨'],
        accessibilityLabel: '',
        isLottie: false,
        mimetype: 'image/webp'
      })),
      fileLength: packUpload.fileLength,
      fileSha256: packUpload.fileSha256,
      fileEncSha256: packUpload.fileEncSha256,
      mediaKey: packUpload.mediaKey,
      directPath: packUpload.directPath,
      mediaKeyTimestamp: Math.floor(Date.now() / 1000),
      stickerPackSize: packUpload.fileLength,
      stickerPackOrigin: proto.Message.StickerPackMessage.StickerPackOrigin.USER_CREATED,
      trayIconFileName: TRAY_FILE_NAME,
      thumbnailDirectPath: thumbUpload.directPath,
      thumbnailSha256: thumbUpload.fileSha256,
      thumbnailEncSha256: thumbUpload.fileEncSha256,
      thumbnailHeight: TRAY_SIZE,
      thumbnailWidth: TRAY_SIZE,
      imageDataHash: thumbUpload.fileSha256.toString('base64')
    }
  }

  const result = await sock.relayMessage(jid, message, {
    ...(messageId ? { messageId } : {}),
    ...(quoted ? { quoted } : {})
  })

  return {
    stickerCount: stickers.length,
    failed,
    // relayMessage resolves to the message id string.
    messageId: (typeof result === 'string' ? result : result?.id) || messageId
  }
}

export default {
  sendStickerPack,
  toPackSticker,
  createZip,
  MAX_PACK_STICKERS,
  MIN_PACK_STICKERS
}
