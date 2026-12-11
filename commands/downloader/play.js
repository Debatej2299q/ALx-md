import { Quality, Ytdl } from '@distube/ytdl-core'
import ytSearch from 'yt-search'
import { settings } from '../../src/config.js'
import { convertToM4a } from '../../src/utils/audio.js'
import { formatNumber, bytes } from '../../src/utils/format.js'

const streamToBuffer = async (stream) => {
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  return Buffer.concat(chunks)
}

const getVideo = async (query) => {
  if (/youtu\.?be|youtube\.com/i.test(query)) {
    return { url: query, title: null, timestamp: null, author: null }
  }
  const result = await ytSearch(query)
  const first = result.videos?.[0]
  if (!first) throw new Error('No YouTube results found')
  return first
}

export default {
  info: {
    name: 'play',
    alias: ['song', 'music'],
    desc: 'Download audio from YouTube',
    usage: '{prefix}play <song or link>',
    example: '{prefix}play Never Gonna Give You Up',
    cooldown: 15000
  },

  async execute(ctx) {
    const query = ctx.text
    if (!query) return ctx.reply(`🎵 Give me a song name or YouTube link.\nExample: ${ctx.prefix}play Perfect`)

    await ctx.react('🔎')
    const video = await getVideo(query)
    const yt = new Ytdl({ cookie: settings.get('api.ytCookie') || undefined })
    const info = await yt.getInfo(video.url)
    const title = info.videoDetails?.title || video.title || 'YouTube audio'
    const duration = info.videoDetails?.lengthSeconds || 0
    const author = info.videoDetails?.author?.name || video.author?.name || 'YouTube'

    const format =
      info.formats.find((item) => item.itag === 140) ||
      info.formats.find((item) => item.hasAudio && !item.hasVideo && item.container === 'mp4') ||
      info.formats.find((item) => item.hasAudio && !item.hasVideo)

    if (!format) throw new Error('No audio format is available for this video')
    const maxBytes = Math.min(Number(settings.get('limits.maxMediaMb', 64)), 24) * 1024 * 1024
    if (format.contentLength && format.contentLength > maxBytes) {
      return ctx.reply(`❌ This track is too large (${bytes(format.contentLength)}). Try a shorter video.`)
    }

    await ctx.reply(
      [
        '╭━━━〔 YOUTUBE AUDIO 〕━━━⬣',
        `┃ ✦ Title : ${title}`,
        `┃ ✦ Channel : ${author}`,
        `┃ ✦ Duration : ${duration ? `${duration}s` : 'unknown'}`,
        `┃ ✦ Size : ${format.contentLength ? bytes(format.contentLength) : 'unknown'}`,
        '╰━━━━━━━━━━━━━━⬣',
        '',
        '⬇️ Downloading audio...'
      ].join('\n')
    )

    await ctx.react('⬇️')
    let buffer = await streamToBuffer(yt.download(info, { format }))
    let mimetype = format.container === 'mp4' ? 'audio/mp4' : 'audio/webm'
    if (format.container !== 'mp4') {
      buffer = await convertToM4a(buffer)
      mimetype = 'audio/mp4'
    }
    if (!buffer.length) throw new Error('Downloaded audio is empty')

    const safeTitle = title.replace(/[\\/:*?"<>|]/g, '').slice(0, 80) || 'audio'
    return ctx.send({
      audio: buffer,
      mimetype,
      fileName: `${safeTitle}.m4a`,
      ptt: false
    })
  }
}
