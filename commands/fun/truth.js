import { pick } from '../../src/utils/format.js'

const TRUTHS = [
  'What is the most embarrassing thing you have searched online?',
  'Who was your first crush?',
  'What is the biggest lie you have ever told?',
  'What is one thing you would never want your parents to know?',
  'What is your most useless talent?',
  'What is the last message you regret sending?',
  'Have you ever pretended to be busy to avoid someone?',
  'What is your funniest failure?',
  'What is a habit you want to break?',
  'What is the most childish thing you still do?',
  'Who in this chat would you trust with a secret?',
  'What is your worst fashion choice ever?',
  'What is the strangest dream you remember?',
  'What is one thing you are secretly proud of?',
  'What is the most awkward thing that happened to you in public?',
  'Have you ever fake-laughed at a joke you did not understand?',
  'What is the pettiest reason you stopped talking to someone?',
  'What is your biggest procrastination excuse?'
]

export default {
  info: {
    name: 'truth',
    alias: ['truths'],
    desc: 'Get a random truth question',
    usage: '{prefix}truth'
  },

  async execute(ctx) {
    return ctx.reply(`💬 *Truth*\n\n${pick(TRUTHS)}`)
  }
}
