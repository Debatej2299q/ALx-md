import { http } from '../../src/utils/http.js'
import { pick } from '../../src/utils/format.js'

const FALLBACK = [
  'Honey never spoils. Archaeologists have found edible honey in ancient Egyptian tombs.',
  'Octopuses have three hearts and blue blood.',
  'A day on Venus is longer than a year on Venus.',
  'Bananas are berries, but strawberries are not.',
  'The Eiffel Tower can grow more than 15 cm taller in hot weather.',
  'Sharks existed before trees did.',
  'Wombat poop is cube-shaped.',
  'There are more possible chess games than atoms in the observable universe.'
]

export default {
  info: {
    name: 'fact',
    alias: ['facts'],
    desc: 'Get a random fun fact',
    usage: '{prefix}fact'
  },

  async execute(ctx) {
    try {
      const res = await http.get('https://uselessfacts.jsph.pl/api/v2/facts/random')
      if (res.data?.text) return ctx.reply(`💡 *Did you know?*\n\n${res.data.text}`)
    } catch {
      // fall through
    }
    return ctx.reply(`💡 *Did you know?*\n\n${pick(FALLBACK)}`)
  }
}
