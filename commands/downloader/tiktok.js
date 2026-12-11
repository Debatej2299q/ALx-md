import { http, getBuffer } from '../../src/utils/http.js'
import { formatNumber, sleep } from '../../src/utils/format.js'

export default {
  info: {
    name: 'tiktok',
    alias: ['tt', 'ttdl'],
    desc: 'Download a TikTok video or photo slideshow',
    usage: '{prefix}tiktok <link>',
    example: '{prefix}tiktok https://www.tiktok.com/@user/video/123',
    cooldown: 15000
  },

  async execute(ctx) {
    const url = ctx.text?.trim()
    if (!url || !/tiktok\.com/i.test(url)) {
      return ctx.reply(`🎵 Give me a TikTok link.\nExample: ${ctx.prefix}tiktok https://www.tiktok.com/@user/video/123`)
    }

    const res = await http.get('https://www.tikwm.com/api/', {
      params: { url, hd: 1 },
      timeout: 45_000
    })
    if (res.data?.code !== 0 || !res.data?.data) {
      return ctx.reply(`❌ TikTok download failed: ${res.data?.msg || 'unknown error'}`)
    }

    const data = res.data.data
    const caption = [
      `🎵 *${data.title || 'TikTok video'}*`,
      `👤 ${data.author || data.username || 'unknown'}`,
      `👀 ${formatNumber(data.play_count || data.views)} • ❤️ ${formatNumber(data.digg_count || data.like)}`,
      '',
      '> Downloaded by ALx-MD'
    ].join('\n')

    if (Array.isArray(data.images) && data.images.length) {
      for (const [index, image] of data.images.slice(0, 10).entries()) {
        const imageUrl = image.startsWith('http') ? image : `https://www.tikwm.com${image}`
        await ctx.send({
          image: { url: imageUrl },
          caption: index === 0 ? caption : ''
        })
        if (index < Math.min(data.images.length, 10) - 1) await sleep(700)
      }
      return null
    }

    const videoUrl = data.hdplay || data.play || data.video
    if (!videoUrl) return ctx.reply('❌ No downloadable video was found in that post.')
    try {
      return await ctx.send({ video: { url: videoUrl }, caption })
    } catch {
      const buffer = await getBuffer(videoUrl, { timeout: 90_000 })
      return ctx.send({ video: buffer, mimetype: 'video/mp4', caption })
    }
  }
}
