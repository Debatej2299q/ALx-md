import { pick } from '../../src/utils/format.js'

const RESPONSES = [
  'It is certain.',
  'Without a doubt.',
  'Yes, definitely.',
  'You can rely on it.',
  'Most likely.',
  'Outlook good.',
  'Yes.',
  'Signs point to yes.',
  'Reply hazy, try again.',
  'Ask again later.',
  'Better not tell you now.',
  'Cannot predict right now.',
  'Concentrate and ask again.',
  "Don't count on it.",
  'My reply is no.',
  'My sources say no.',
  'Outlook not so good.',
  'Very doubtful.',
  'Absolutely not.',
  'The odds are in your favour.'
]

export default {
  info: {
    name: '8ball',
    alias: ['eightball', 'ask'],
    desc: 'Ask the magic 8-ball a question',
    usage: '{prefix}8ball <question>',
    example: '{prefix}8ball Will I win today?'
  },

  async execute(ctx) {
    const question = ctx.text
    if (!question) return ctx.reply(`🎱 Ask me a question.\nExample: ${ctx.prefix}8ball Will I win today?`)
    return ctx.reply(
      ['🎱 *Magic 8-Ball*', '', `Q: ${question}`, `A: *${pick(RESPONSES)}*`].join('\n')
    )
  }
}
