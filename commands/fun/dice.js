import { randInt } from '../../src/utils/format.js'

export default {
  info: {
    name: 'dice',
    alias: ['roll'],
    desc: 'Roll a dice',
    usage: '{prefix}dice [sides]',
    example: '{prefix}dice 20'
  },

  async execute(ctx) {
    const sides = Math.min(Math.max(Number(ctx.args[0]) || 6, 2), 1000)
    const value = randInt(1, sides)
    return ctx.reply(`🎲 You rolled a *${value}* on a ${sides}-sided dice.`)
  }
}
