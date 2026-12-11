import crypto from 'node:crypto'
import { bar, mention, pick } from '../../src/utils/format.js'
import { getMentioned } from '../../src/utils/message.js'

const COMMENTS = [
  'A match made in the group chat! 💞',
  'There is definitely some chemistry here. ✨',
  'Friendship goals, or something more? 👀',
  'The universe says give it a try. 🌙',
  'Hmm... maybe just friends? 😅',
  'This one needs more investigation. 🔍',
  'A plot twist is loading. 🍿'
]

export default {
  info: {
    name: 'ship',
    alias: ['love', 'match'],
    desc: 'Calculate compatibility between two members',
    usage: '{prefix}ship [@user1 @user2]',
    groupOnly: true
  },

  async execute(ctx) {
    const metadata = await ctx.getGroupMetadata()
    const mentioned = getMentioned(ctx.m)
    const participants = metadata.participants.map((participant) => participant.id)
    let first = mentioned[0] || ctx.sender.jid
    let second = mentioned[1]

    if (!second) {
      const options = participants.filter((jid) => jid !== first)
      second = options.length ? pick(options) : first
    }
    if (first === second && participants.length > 1) {
      second = participants.find((jid) => jid !== first) || first
    }

    const hash = crypto
      .createHash('sha256')
      .update([first, second].sort().join(':'))
      .digest()
    const score = hash[0] % 101
    const comment =
      score >= 80
        ? 'Soulmate energy! 💍'
        : score >= 60
          ? 'Very promising! 💖'
          : score >= 40
            ? 'There is a spark. ✨'
            : score >= 20
              ? 'Could work with effort. 🤔'
              : 'The stars are not aligned. 🌧️'

    return ctx.reply(
      [
        '╭━━━〔 HEART MATCH 〕━━━⬣',
        `┃ ✦ ${mention(first)}`,
        `┃ ✦ ${mention(second)}`,
        `┃ ✦ Score : *${score}%*`,
        `┃ ${bar(score, 14)}`,
        `┃ ✦ Verdict : ${comment}`,
        '╰━━━━━━━━━━━━━━⬣',
        '',
        `> ${pick(COMMENTS)}`
      ].join('\n'),
      { mentions: [first, second] }
    )
  }
}
