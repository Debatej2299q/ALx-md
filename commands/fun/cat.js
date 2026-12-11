import { getBuffer, getJson } from '../../src/utils/http.js'

export default {
  info: {
    name: 'cat',
    alias: ['catpic'],
    desc: 'Get a random cat picture',
    usage: '{prefix}cat',
    cooldown: 5000
  },

  async execute(ctx) {
    const url = `https://cataas.com/cat?width=800&height=800&t=${Date.now()}`
    const buffer = await getBuffer(url, { timeout: 45_000 })
    if (!buffer.length) return ctx.reply('❌ The cat is hiding. Try again.')
    return ctx.send({ image: buffer, caption: '🐱 Random cat' })
  }
}
