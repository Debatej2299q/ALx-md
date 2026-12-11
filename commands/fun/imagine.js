import { http, getBuffer } from '../../src/utils/http.js'
import { extractQuotedText } from '../../src/utils/message.js'
import { settings } from '../../src/config.js'
import { randInt } from '../../src/utils/format.js'

export default {
  info: {
    name: 'imagine',
    alias: ['imagegen', 'gen'],
    desc: 'Generate an AI image from a prompt',
    usage: '{prefix}imagine <prompt>',
    example: '{prefix}imagine a cyberpunk cat riding a motorbike',
    cooldown: 15000
  },

  async execute(ctx) {
    const prompt = ctx.text || extractQuotedText(ctx.m)
    if (!prompt) return ctx.reply(`🎨 Describe the image you want.\nExample: ${ctx.prefix}imagine a neon city at night`)

    const model = settings.get('api.aiImageModel', 'flux')
    const seed = randInt(1, 1_000_000)
    const url =
      `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}` +
      `?width=768&height=768&nologo=true&model=${encodeURIComponent(model)}&seed=${seed}`

    await ctx.react('🎨')
    const buffer = await getBuffer(url, { timeout: 120_000 })
    if (!buffer.length) return ctx.reply('❌ The image generator returned an empty result.')
    return ctx.send({
      image: buffer,
      caption: `🎨 *${prompt}*\n\n> Generated with ${model}`
    })
  }
}
