import { pick, mention } from '../../src/utils/format.js'
import { getMentioned } from '../../src/utils/message.js'

const COMPLIMENTS = [
  'You make even a boring day feel a little brighter.',
  'Your energy is contagious in the best way.',
  'You have a great laugh.',
  'You are smarter than you give yourself credit for.',
  'Your kindness does not go unnoticed.',
  'You are the kind of person people remember.',
  'You have excellent taste in group chats.',
  'You could make a rainy day feel cozy.',
  'Your confidence looks good on you.',
  'You are doing better than you think.',
  'You have a talent for making people feel welcome.',
  'The world needs more people like you.'
]

export default {
  info: {
    name: 'compliment',
    alias: ['compli'],
    desc: 'Send a genuine compliment',
    usage: '{prefix}compliment [@user]'
  },

  async execute(ctx) {
    const mentioned = getMentioned(ctx.m)
    const target = mentioned[0] || ctx.sender.jid
    const name = mentioned.length ? mention(target) : 'You'
    return ctx.reply(`💖 ${name}, ${pick(COMPLIMENTS)}`, mentioned.length ? { mentions: [target] } : {})
  }
}
