import { pick, mention } from '../../src/utils/format.js'
import { getMentioned } from '../../src/utils/message.js'

const ROASTS = [
  'You bring everyone so much joy... when you leave the room.',
  'You are proof that even autocorrect cannot fix everything.',
  'Your secrets are safe with me. I was not even listening.',
  'You are like a cloud: when you disappear, it is a beautiful day.',
  'You have a face made for radio.',
  'I would agree with you, but then we would both be wrong.',
  'You are not stupid; you just have bad luck when thinking.',
  'Your wallet called. It is lonely.',
  'You are the reason shampoo has instructions.',
  'You are not lazy; you are on energy-saving mode.',
  'I have seen better comebacks from a boomerang.',
  'You are the human version of a “skip ad” button.',
  'You are like a software update: every time you appear, I think “not now.”',
  'You are not a snack; you are a whole microwave meal nobody asked for.'
]

export default {
  info: {
    name: 'roast',
    alias: ['burn'],
    desc: 'Playfully roast a member',
    usage: '{prefix}roast [@user]'
  },

  async execute(ctx) {
    const mentioned = getMentioned(ctx.m)
    const target = mentioned[0] || ctx.sender.jid
    const name = mentioned.length ? mention(target) : 'you'
    return ctx.reply(`🔥 ${name}, ${pick(ROASTS)}`, mentioned.length ? { mentions: [target] } : {})
  }
}
