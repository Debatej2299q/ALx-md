import { http } from '../../src/utils/http.js'
import { extractQuotedText } from '../../src/utils/message.js'

export default {
  info: {
    name: 'lyrics',
    alias: ['lyric'],
    desc: 'Find song lyrics',
    usage: '{prefix}lyrics <song or artist - title>',
    example: '{prefix}lyrics Ed Sheeran - Perfect'
  },

  async execute(ctx) {
    const query = ctx.text || extractQuotedText(ctx.m)
    if (!query) return ctx.reply(`🎵 Which song?\nExample: ${ctx.prefix}lyrics Ed Sheeran - Perfect`)

    const parts = query.split(/\s+-\s+/)
    let artist = parts.length > 1 ? parts[0].trim() : ''
    let title = parts.length > 1 ? parts.slice(1).join(' - ').trim() : query.trim()

    if (!artist) {
      const suggestion = await http.get(`https://api.lyrics.ovh/suggest/${encodeURIComponent(title)}`)
      const first = suggestion.data?.data?.[0]
      if (!first) return ctx.reply(`❌ No song found for *${query}*.`)
      artist = first.artist?.name || ''
      title = first.title || title
    }

    const res = await http.get(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`
    )
    const lyrics = String(res.data?.lyrics || '').trim()
    if (!lyrics) return ctx.reply(`❌ Lyrics not found for *${title}*.`)

    return ctx.reply(
      [
        `🎵 *${title}*`,
        artist ? `👤 ${artist}` : '',
        '',
        lyrics.slice(0, 3500),
        lyrics.length > 3500 ? '\n… (truncated)' : ''
      ]
        .filter(Boolean)
        .join('\n')
    )
  }
}
