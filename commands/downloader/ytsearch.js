import ytSearch from 'yt-search'
import { formatNumber } from '../../src/utils/format.js'

export default {
  info: {
    name: 'ytsearch',
    alias: ['yts'],
    desc: 'Search YouTube and show the top results',
    usage: '{prefix}ytsearch <query>',
    example: '{prefix}ytsearch lo-fi beats'
  },

  async execute(ctx) {
    const query = ctx.text
    if (!query) return ctx.reply(`🔍 What should I search on YouTube?\nExample: ${ctx.prefix}ytsearch lo-fi beats`)

    const result = await ytSearch(query)
    const videos = (result.videos || []).slice(0, 6)
    if (!videos.length) return ctx.reply(`❌ No results for *${query}*.`)

    const lines = videos.map((video, index) => {
      return [
        `${index + 1}. *${video.title}*`,
        `   ⏱️ ${video.timestamp || '?'} • 👀 ${formatNumber(video.views)}`,
        `   🔗 ${video.url}`
      ].join('\n')
    })

    return ctx.reply(`🔍 *YouTube results for “${query}”*\n\n${lines.join('\n\n')}`)
  }
}
