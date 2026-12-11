import { downloadContentFromMessage } from '@whiskeysockets/baileys'
import { unwrapMessage, getQuotedMessage, getContent } from './message.js'

const MEDIA_TYPES = {
  imageMessage: 'image',
  videoMessage: 'video',
  audioMessage: 'audio',
  stickerMessage: 'sticker',
  documentMessage: 'document'
}

const findMedia = (message) => {
  const content = unwrapMessage(message)
  for (const [key, type] of Object.entries(MEDIA_TYPES)) {
    if (content?.[key]) return { key, type, message: content[key], quoted: false }
  }
  return null
}

export const getMedia = (m) => {
  const direct = findMedia(m?.message)
  if (direct) return direct

  const quoted = getQuotedMessage(m)
  if (quoted) {
    const nested = findMedia(quoted)
    if (nested) return { ...nested, quoted: true }
  }
  return null
}

export const downloadMedia = async (media) => {
  if (!media?.message || !media?.type) throw new Error('No media to download')
  const stream = await downloadContentFromMessage(media.message, media.type)
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  const buffer = Buffer.concat(chunks)
  if (!buffer.length) throw new Error('Downloaded media is empty')
  return buffer
}

export const mediaToMessage = (type, buffer, extra = {}) => {
  switch (type) {
    case 'image':
      return { image: buffer, ...extra }
    case 'video':
      return { video: buffer, ...extra }
    case 'audio':
      return { audio: buffer, mimetype: extra.mimetype || 'audio/mp4', ptt: Boolean(extra.ptt), ...extra }
    case 'sticker':
      return { sticker: buffer, ...extra }
    case 'document':
      return {
        document: buffer,
        mimetype: extra.mimetype || 'application/octet-stream',
        fileName: extra.fileName || 'file',
        ...extra
      }
    default:
      return { document: buffer, fileName: extra.fileName || 'file', ...extra }
  }
}

export const mediaFileName = (media) => {
  const content = getContent({ message: media?.message })
  return (
    content?.documentMessage?.fileName ||
    content?.documentMessage?.title ||
    `${media?.type || 'file'}-${Date.now()}`
  )
}

export const mediaMime = (media) => {
  const content = getContent({ message: media?.message })
  return content?.documentMessage?.mimetype || content?.audioMessage?.mimetype || ''
}

export const isAnimatedSticker = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false
  return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP'
    ? buffer.includes(Buffer.from('ANIM'))
    : false
}
