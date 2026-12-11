import { Ytdl } from '@distube/ytdl-core'
import ytSearch from 'yt-search'
import { settings } from '../../src/config.js'
import { bytes } from '../../src/utils/format.js'

const streamToBuffer = async (stream) => {
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  return Buffer.concat(chunks)
}

export default {
  info: {
    name: 'video',
    alias: ['ytvideo', 'mp4'],
    desc: 'Download a YouTube video as MP4',
    usage: '{prefix}video <title or link>',
    example: '{prefix}video Blender open movie',
    cooldown: 20000
  },

  async execute(ctx) {
    const query = ctx.text
    if (!query) return ctx.reply(`🎬 Give me a video title or YouTube link.\nExample: ${ctx.prefix}video Blender open movie`)

    let url = query
    let searched
    if (!/youtu\.?be|youtube\.com/i.test(query)) {
      const result = await ytSearch(query)
      searched = result.videos?.[0]
      if (!searched) throw new Error('No YouTube results found')
      url = searched.url
    }

    const yt = new Ytdl({ cookie: settings.get('api.ytCookie') || undefined })
    const info = await yt.getInfo(url)
    const title = info.videoDetails?.title || searched?.title || 'YouTube video'
    const maxBytes = Math.min(Number(settings.get('limits.maxMediaMb', 64)), 64) * 1024 * 1024

    const combined = info.formats
      .filter((format) => format.hasAudio && format.hasVideo && format.container === 'mp4')
      .sort((a, b) => (b.height || 0) - (a.height || 0))
    const format = combined.find((item) => !item.contentLength || item.contentLength <= maxBytes)
    if (!format) throw new Error('No direct MP4 format is available under the size limit')

    await ctx.reply(
      [
        '╭━━━〔 YOUTUBE VIDEO 〕━━━⬣',
        `┃ ✦ Title : ${title}`,
        `┃ ✦ Quality : ${format.qualityLabel || format.height || 'unknown'}`,
        `┃ ✦ Size : ${format.contentLength ? bytes(format.contentLength) : 'unknown'}`,
        '╰━━━━━━━━━━━━━━⬣',
        '',
        '⬇️ Downloading video...'
      ].join('\n')
    )

    const buffer = await streamToBuffer(yt.download(info, { format }))
    if (!buffer.length) throw new Error('Downloaded video is empty')
    return ctx.send({
      video: buffer,
      mimetype: 'video/mp4',
      caption: `🎬 *${title}*`
    })
  }
}
