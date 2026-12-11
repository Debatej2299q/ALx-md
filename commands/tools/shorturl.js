import { http } from '../../src/utils/http.js'

export default {
  info: {
    name: 'shorturl',
    alias: ['tinyurl', 'short'],
    desc: 'Shorten a long URL',
    usage: '{prefix}shorturl <url>',
    example: '{prefix}shorturl https://github.com/Debatej2299q/ALx-md'
  },

  async execute(ctx) {
    const raw = ctx.text?.trim()
    if (!raw) return ctx.reply(`🔗 Give me a URL to shorten.\nExample: ${ctx.prefix}shorturl https://example.com`)
    const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`

    try {
      const res = await http.get('https://tinyurl.com/api-create.php', { params: { url } })
      const short = String(res.data || '').trim()
      if (!/^https?:\/\//i.test(short)) throw new Error('Invalid response')
      return ctx.reply(`🔗 *Short URL*\n${short}`)
    } catch {
      return ctx.reply('❌ Could not shorten that URL. Make sure it is public and valid.')
    }
  }
}
