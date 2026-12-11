import { http } from '../../src/utils/http.js'
import { pick } from '../../src/utils/format.js'

const FALLBACK = [
  ['The only way to do great work is to love what you do.', 'Steve Jobs'],
  ['Life is what happens when you are busy making other plans.', 'John Lennon'],
  ['The future belongs to those who believe in the beauty of their dreams.', 'Eleanor Roosevelt'],
  ['It always seems impossible until it is done.', 'Nelson Mandela'],
  ['Do not watch the clock. Do what it does. Keep going.', 'Sam Levenson'],
  ['The best time to plant a tree was 20 years ago. The second best time is now.', 'Chinese Proverb']
]

export default {
  info: {
    name: 'quote',
    alias: ['quotes'],
    desc: 'Get an inspirational quote',
    usage: '{prefix}quote'
  },

  async execute(ctx) {
    try {
      const res = await http.get('https://zenquotes.io/api/random')
      const item = Array.isArray(res.data) ? res.data[0] : null
      if (item?.q) return ctx.reply(`💭 *${item.q}*\n\n— ${item.a}`)
    } catch {
      // fall through
    }
    const [quote, author] = pick(FALLBACK)
    return ctx.reply(`💭 *${quote}*\n\n— ${author}`)
  }
}
