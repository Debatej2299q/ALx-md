import { getBuffer, http } from './http.js'

const USER_AGENT =
  'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'

const SEARCH_URL = 'https://www.pinterest.com/search/pins/'
const ORIG_RE =
  /"orig":\{"width":(\d+),"height":(\d+),"url":"(https:\/\/i\.pinimg\.com\/[^"]+?)"/g
const ANY_RE =
  /https:\/\/i\.pinimg\.com\/(?:originals|736x|474x|236x)\/[^"\\\s)]+?\.(?:jpg|jpeg|png|webp)/gi

const imageKey = (url) => String(url).split('/').pop()

const cleanUrl = (url) => String(url).replace(/\\+\//g, '/').replace(/\\u002F/gi, '/')

const parseHtml = (html, { limit, minWidth, minHeight }) => {
  const text = String(html).replace(/\\"/g, '"')
  const seen = new Set()
  const images = []

  ORIG_RE.lastIndex = 0
  let match
  while ((match = ORIG_RE.exec(text))) {
    const width = Number(match[1])
    const height = Number(match[2])
    const url = cleanUrl(match[3])
    if (!Number.isFinite(width) || !Number.isFinite(height)) continue
    if (width < minWidth || height < minHeight) continue
    if (!/^https:\/\/i\.pinimg\.com\/originals\//.test(url)) continue
    const key = imageKey(url)
    if (seen.has(key)) continue
    seen.add(key)
    images.push({ width, height, url })
    if (images.length >= limit) break
  }

  // Fallback for layouts that only expose smaller renditions. Upgrade the
  // rendition to /originals/ so the bot sends the highest quality available.
  if (!images.length) {
    for (const raw of text.match(ANY_RE) || []) {
      const url = cleanUrl(raw)
      if (/\/60x60\//.test(url)) continue
      const original = url.replace(/\/(?:736x|474x|236x)\//, '/originals/')
      const key = imageKey(original)
      if (seen.has(key)) continue
      seen.add(key)
      images.push({ width: null, height: null, url: original })
      if (images.length >= limit) break
    }
  }

  return images
}

export const searchPinterest = async (query, options = {}) => {
  const { limit = 20, minWidth = 200, minHeight = 200 } = options
  const response = await http.get(SEARCH_URL, {
    params: { q: query, rs: 'typed' },
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'text/html,application/xhtml+xml',
      'Accept-Language': 'en-US,en;q=0.9',
      Referer: 'https://www.pinterest.com/'
    },
    timeout: 30_000
  })
  return parseHtml(response.data, { limit, minWidth, minHeight })
}

export const downloadPin = async (url) => {
  const candidates = [url]
  if (url.includes('/originals/')) candidates.push(url.replace('/originals/', '/736x/'))

  let lastError
  for (const candidate of candidates) {
    try {
      const buffer = await getBuffer(candidate, {
        headers: {
          'User-Agent': USER_AGENT,
          Referer: 'https://www.pinterest.com/',
          Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8'
        },
        timeout: 45_000
      })
      if (buffer?.length) return buffer
      lastError = new Error('Empty image response')
    } catch (error) {
      lastError = error
    }
  }
  throw lastError || new Error('Could not download that Pinterest image')
}

const MODES = {
  s: 'sticker',
  st: 'sticker',
  sticker: 'sticker',
  stickers: 'sticker',
  stiker: 'sticker',
  img: 'image',
  imgs: 'image',
  image: 'image',
  images: 'image',
  photo: 'image',
  photos: 'image',
  pic: 'image',
  pics: 'image'
}

export const parsePinterestArgs = (
  args = [],
  { defaultMode = 'image', defaultCount = 3, maxCount = 10, allowMode = true } = {}
) => {
  let mode
  let count
  const words = []

  for (const token of args) {
    const lower = String(token).toLowerCase()
    if (allowMode && !mode && MODES[lower]) {
      mode = MODES[lower]
      continue
    }
    if (count === undefined && /^\d+$/.test(token)) {
      const value = Number(token)
      if (value >= 1 && value <= maxCount) {
        count = value
        continue
      }
    }
    words.push(token)
  }

  return {
    mode: mode || defaultMode,
    count: Math.min(Math.max(count ?? defaultCount, 1), maxCount),
    query: words.join(' ').trim()
  }
}

export default { searchPinterest, downloadPin, parsePinterestArgs }
