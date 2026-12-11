import crypto from 'node:crypto'
import { bar, mention } from '../../src/utils/format.js'
import { getMentioned } from '../../src/utils/message.js'

export default {
  info: {
    name: 'rate',
    alias: ['rating'],
    desc: 'Rate anything out of 100',
    usage: '{prefix}rate <thing> | {prefix}rate @user',
    example: '{prefix}rate my coding skills'
  },

  async execute(ctx) {
    const mentioned = getMentioned(ctx.m)
    const target = mentioned[0] || ctx.sender.jid
    const subject = ctx.text || (mentioned.length ? 'this person' : 'you')
    const hash = crypto.createHash('sha256').update(`${target}:${subject}`).digest()
    const score = hash[0] % 101
    const label =
      score >= 90
        ? 'Legendary'
        : score >= 75
          ? 'Excellent'
          : score >= 50
            ? 'Solid'
            : score >= 25
              ? 'Needs work'
              : 'Rough day'
    const name = mentioned.length ? mention(target) : subject

    return ctx.reply(
      [
        '╭━━━〔 RATING 〕━━━⬣',
        `┃ ✦ Target : ${name}`,
        `┃ ✦ Score : *${score}/100*`,
        `┃ ${bar(score, 14)}`,
        `┃ ✦ Label : ${label}`,
        '╰━━━━━━━━━━━━━━⬣'
      ].join('\n'),
      mentioned.length ? { mentions: [target] } : {}
    )
  }
}
