import { http } from '../../src/utils/http.js'

export default {
  info: {
    name: 'meme',
    alias: ['memes'],
    desc: 'Get a random wholesome meme',
    usage: '{prefix}meme',
    cooldown: 5000
  },

  async execute(ctx) {
    const res = await http.get('https://meme-api.com/gimme/wholesomememes')
    const data = res.data
    if (!data?.url) return ctx.reply('❌ Could not fetch a meme right now. Try again soon.')

    return ctx.send({
      image: { url: data.url },
      caption: [
        `😂 *${data.title}*`,
        `r/${data.subreddit} • by ${data.author || 'unknown'}`,
        data.postLink ? `🔗 ${data.postLink}` : ''
      ]
        .filter(Boolean)
        .join('\n')
    })
  }
}
