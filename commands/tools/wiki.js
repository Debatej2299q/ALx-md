import { http } from '../../src/utils/http.js'
import { extractQuotedText } from '../../src/utils/message.js'

export default {
  info: {
    name: 'wiki',
    alias: ['wikipedia'],
    desc: 'Look up a topic on Wikipedia',
    usage: '{prefix}wiki <topic>',
    example: '{prefix}wiki Baileys'
  },

  async execute(ctx) {
    const query = ctx.text || extractQuotedText(ctx.m)
    if (!query) return ctx.reply(`📚 What should I look up?\nExample: ${ctx.prefix}wiki WhatsApp`)

    const res = await http.get(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`
    )
    const data = res.data
    if (!data?.extract) return ctx.reply(`❌ No Wikipedia article found for *${query}*.`)

    const caption = [
      `📚 *${data.title}*`,
      '',
      data.extract,
      '',
      data.content_urls?.desktop?.page ? `🔗 ${data.content_urls.desktop.page}` : ''
    ]
      .filter(Boolean)
      .join('\n')

    if (data.thumbnail?.source) {
      return ctx.send({ image: { url: data.thumbnail.source }, caption })
    }
    return ctx.reply(caption)
  }
}
