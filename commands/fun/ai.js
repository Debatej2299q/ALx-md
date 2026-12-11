import { http } from '../../src/utils/http.js'
import { extractQuotedText } from '../../src/utils/message.js'
import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'ai',
    alias: ['gpt', 'chat'],
    desc: 'Chat with a free AI model',
    usage: '{prefix}ai <prompt>',
    example: '{prefix}ai explain quantum computing simply',
    cooldown: 5000
  },

  async execute(ctx) {
    const prompt = ctx.text || extractQuotedText(ctx.m)
    if (!prompt) return ctx.reply(`🤖 What should I ask?\nExample: ${ctx.prefix}ai tell me a short story`)

    const model = settings.get('api.aiModel', 'openai')
    const system = 'You are ALx-MD, a concise and helpful WhatsApp assistant. Keep answers short and friendly.'
    const url =
      `https://text.pollinations.ai/${encodeURIComponent(prompt.slice(0, 1800))}` +
      `?model=${encodeURIComponent(model)}&system=${encodeURIComponent(system)}`

    const res = await http.get(url, { timeout: 60_000 })
    let answer = res.data
    if (typeof answer !== 'string') {
      answer = answer?.choices?.[0]?.message?.content || answer?.response || JSON.stringify(answer)
    }
    answer = String(answer || '').trim()
    if (!answer) return ctx.reply('❌ The AI did not return an answer. Try again.')

    return ctx.reply(answer.length > 4000 ? `${answer.slice(0, 4000)}…` : answer)
  }
}
