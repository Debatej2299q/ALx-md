import { getBuffer, getJson } from '../../src/utils/http.js'

export default {
  info: {
    name: 'dog',
    alias: ['dogpic'],
    desc: 'Get a random dog picture',
    usage: '{prefix}dog',
    cooldown: 5000
  },

  async execute(ctx) {
    const data = await getJson('https://dog.ceo/api/breeds/image/random')
    if (!data?.message) return ctx.reply('❌ The dog ran away. Try again.')
    const buffer = await getBuffer(data.message, { timeout: 45_000 })
    return ctx.send({ image: buffer, caption: '🐶 Random dog' })
  }
}
