export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const pick = (items = []) => items[Math.floor(Math.random() * items.length)]

export const randInt = (min, max) => {
  const low = Math.ceil(Math.min(min, max))
  const high = Math.floor(Math.max(min, max))
  return Math.floor(Math.random() * (high - low + 1)) + low
}

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

export const runtime = (seconds = process.uptime()) => {
  const total = Math.max(0, Math.floor(Number(seconds) || 0))
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const secs = total % 60
  const parts = []
  if (days) parts.push(`${days}d`)
  if (hours || days) parts.push(`${hours}h`)
  if (minutes || hours || days) parts.push(`${minutes}m`)
  parts.push(`${secs}s`)
  return parts.join(' ')
}

export const bytes = (value) => {
  const size = Number(value) || 0
  if (size < 1024) return `${size} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let index = -1
  let amount = size
  do {
    amount /= 1024
    index += 1
  } while (amount >= 1024 && index < units.length - 1)
  return `${amount.toFixed(amount >= 10 ? 0 : 1)} ${units[index]}`
}

export const bar = (percent, size = 10) => {
  const filled = Math.round((clamp(Number(percent) || 0, 0, 100) / 100) * size)
  return `${'█'.repeat(filled)}${'░'.repeat(Math.max(0, size - filled))}`
}

export const truncate = (text, max = 120) => {
  const value = String(text ?? '').replace(/\s+/g, ' ').trim()
  return value.length > max ? `${value.slice(0, Math.max(0, max - 1))}…` : value
}

export const capitalize = (text = '') => {
  const value = String(text)
  return value ? value[0].toUpperCase() + value.slice(1) : value
}

export const titleCase = (text = '') =>
  String(text)
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((word) => capitalize(word))
    .join(' ')

export const formatNumber = (value, locale = 'en-US') => {
  const number = Number(value)
  if (!Number.isFinite(number)) return '0'
  return new Intl.NumberFormat(locale, { notation: number >= 100000 ? 'compact' : 'standard' }).format(
    number
  )
}

export const timeIn = (timeZone, date = new Date()) => {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      dateStyle: 'medium',
      timeStyle: 'medium'
    }).format(date)
  } catch {
    return date.toLocaleString()
  }
}

export const dateIn = (timeZone, date = new Date()) => {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(date)
  } catch {
    return date.toDateString()
  }
}

export const mention = (jid = '') => `@${String(jid).split('@')[0].split(':')[0]}`

export const box = (title, lines = [], footer = '') => {
  const head = `╭━━━〔 ${String(title).toUpperCase()} 〕━━━⬣`
  const body = lines.filter(Boolean).map((line) => `┃ ${line}`)
  const tail = '╰━━━━━━━━━━━━━━⬣'
  return [head, ...body, tail, footer].filter(Boolean).join('\n')
}

export const bullet = (items = []) =>
  items
    .filter(Boolean)
    .map((item) => `• ${item}`)
    .join('\n')

export const percent = (part, total) => {
  if (!total) return 0
  return Math.round((Number(part) / Number(total)) * 100)
}

export const pad = (value, length = 2) => String(value).padStart(length, '0')

export const safeJson = (value, fallback = null) => {
  try {
    return JSON.parse(value)
  } catch {
    return fallback
  }
}
