import { pick } from '../../src/utils/format.js'

const QUESTIONS = [
  ['Would you rather be able to fly or be invisible?', 'Fly', 'Be invisible'],
  ['Would you rather never use social media again or never watch another movie?', 'Quit social media', 'Quit movies'],
  ['Would you rather have unlimited money or unlimited time?', 'Unlimited money', 'Unlimited time'],
  ['Would you rather always be 10 minutes late or always be 20 minutes early?', '10 minutes late', '20 minutes early'],
  ['Would you rather live without music or live without movies?', 'No music', 'No movies'],
  ['Would you rather explore space or the deep ocean?', 'Space', 'Deep ocean'],
  ['Would you rather have a pet dinosaur or a pet dragon?', 'Dinosaur', 'Dragon'],
  ['Would you rather know how you die or when you die?', 'How', 'When'],
  ['Would you rather be famous for something embarrassing or unknown forever?', 'Famous', 'Unknown'],
  ['Would you rather only eat sweet food or only eat spicy food?', 'Sweet', 'Spicy'],
  ['Would you rather teleport anywhere or read minds?', 'Teleport', 'Read minds'],
  ['Would you rather have no Wi-Fi for a month or no coffee for a month?', 'No Wi-Fi', 'No coffee']
]

export default {
  info: {
    name: 'wouldyou',
    alias: ['wyr', 'wouldyourather'],
    desc: 'Get a would-you-rather question',
    usage: '{prefix}wouldyou'
  },

  async execute(ctx) {
    const [question, first, second] = pick(QUESTIONS)
    return ctx.reply(
      [
        '🤔 *Would you rather...*',
        '',
        question,
        '',
        `🅰️ ${first}`,
        `🅱️ ${second}`,
        '',
        'Reply with A or B!'
      ].join('\n')
    )
  }
}
