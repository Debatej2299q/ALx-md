import { http } from '../../src/utils/http.js'
import { pick } from '../../src/utils/format.js'

const FALLBACK = [
  'Take a deep breath and give yourself credit for how far you have come.',
  'You do not have to have everything figured out today.',
  'Small steps still move you forward.',
  'Rest is productive too.',
  'Be as kind to yourself as you are to your friends.',
  'The version of you that made it this far is worth celebrating.'
]

export default {
  info: {
    name: 'advice',
    alias: ['advise'],
    desc: 'Get a piece of advice',
    usage: '{prefix}advice'
  },

  async execute(ctx) {
    try {
      const res = await http.get('https://api.adviceslip.com/advice')
      const advice = res.data?.slip?.advice
      if (advice) return ctx.reply(`🧠 *Advice*\n\n${advice}`)
    } catch {
      // fall through
    }
    return ctx.reply(`🧠 *Advice*\n\n${pick(FALLBACK)}`)
  }
}
