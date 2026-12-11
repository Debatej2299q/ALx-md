import { http } from '../../src/utils/http.js'
import { settings } from '../../src/config.js'
import { sleep } from '../../src/utils/format.js'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

const shortcodeToMediaId = (shortcode) => {
  let id = 0n
  for (const char of shortcode) {
    const index = ALPHABET.indexOf(char)
    if (index === -1) throw new Error('Invalid Instagram shortcode')
    id = id * 64n + BigInt(index)
  }
  return id.toString()
}

const extractShortcode = (url) => {
  const match = String(url).match(/instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/i)
  return match?.[1] || ''
}

const pickItems = (item) => {
  const media = Array.isArray(item?.carousel_media) && item.carousel_media.length
    ? item.carousel_media
    : [item]
  return media
    .map((entry) => {
      const video = entry?.video_versions?.[0]?.url
      const image = entry?.image_versions2?.candidates?.[0]?.url
      if (video) return { type: 'video', url: video }
      if (image) return { type: 'image', url: image }
      return null
    })
    .filter(Boolean)
}

export default {
  info: {
    name: 'insta',
    alias: ['ig', 'instagram', 'reel'],
    desc: 'Download Instagram posts, reels or photos',
    usage: '{prefix}insta <link>',
    example: '{prefix}insta https://www.instagram.com/reel/ABC123/',
    cooldown: 15000
  },

  async execute(ctx) {
    const url = ctx.text?.trim()
    if (!url || !/instagram\.com/i.test(url)) {
      return ctx.reply(`📸 Give me an Instagram link.\nExample: ${ctx.prefix}insta https://www.instagram.com/reel/ABC123/`)
    }

    const shortcode = extractShortcode(url)
    if (!shortcode) return ctx.reply('❌ I could not find a post shortcode in that link.')

    const cookie = settings.get('api.igCookie')
    if (cookie) {
      try {
        const mediaId = shortcodeToMediaId(shortcode)
        const csrf = cookie.match(/csrftoken=([^;]+)/)?.[1] || ''
        const res = await http.get(`https://www.instagram.com/api/v1/media/${mediaId}/info/`, {
          headers: {
            cookie,
            'x-ig-app-id': '936619743392459',
            'x-csrftoken': csrf,
            Referer: 'https://www.instagram.com/',
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
          },
          timeout: 45_000
        })
        const item = res.data?.items?.[0]
        const media = pickItems(item)
        if (media.length) {
          const username = item?.user?.username || 'instagram'
          const caption = [
            `📸 *Instagram media*`,
            `👤 @${username}`,
            item?.caption?.text ? `\n${String(item.caption.text).slice(0, 500)}` : '',
            '',
            '> Downloaded by ALx-MD'
          ].join('\n')

          for (const [index, entry] of media.slice(0, 10).entries()) {
            await ctx.send(
              entry.type === 'video'
                ? { video: { url: entry.url }, caption: index === 0 ? caption : '' }
                : { image: { url: entry.url }, caption: index === 0 ? caption : '' }
            )
            if (index < Math.min(media.length, 10) - 1) await sleep(700)
          }
          return null
        }
      } catch (error) {
        // Fall through to a clear, actionable message.
      }
    }

    // Optional legacy fallback. It is intentionally last because some public mirrors are unreliable.
    try {
      const { igdl } = await import('ruhend-scraper')
      const result = await igdl(url)
      const links = Array.isArray(result) ? result : []
      if (links.length) {
        for (const [index, link] of links.slice(0, 10).entries()) {
          const isVideo = /\.mp4/i.test(link)
          await ctx.send(
            isVideo
              ? { video: { url: link }, caption: index === 0 ? '📸 Instagram media' : '' }
              : { image: { url: link }, caption: index === 0 ? '📸 Instagram media' : '' }
          )
        }
        return null
      }
    } catch {
      // ignore
    }

    return ctx.reply(
      [
        '❌ Instagram requires a logged-in session for this post.',
        '',
        'Add `IG_COOKIE` to your `.env` file:',
        '1. Log in to Instagram in a browser.',
        '2. Copy the full `Cookie` request header.',
        '3. Paste it after `IG_COOKIE=` and restart the bot.'
      ].join('\n')
    )
  }
}
