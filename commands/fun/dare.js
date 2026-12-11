import { pick } from '../../src/utils/format.js'

const DARES = [
  'Send a selfie with a funny face.',
  'Type your next five messages with your eyes closed.',
  'Do your best impression of another person in the chat.',
  'Send the last photo in your gallery.',
  'Speak only in rhymes for the next five minutes.',
  'Send a voice note singing your favourite song.',
  'Change your WhatsApp status to “I lost a dare” for ten minutes.',
  'Tell the group one hidden talent you have.',
  'Send a screenshot of your home screen.',
  'Write a short poem about the person above you.',
  'Do ten push-ups and report back.',
  'Send the first emoji that appears in your recent emojis.',
  'Use only uppercase letters for your next three messages.',
  'Compliment every person in the chat.',
  'Send a voice note saying “I am the main character” dramatically.',
  'Share the most recent meme you saved.',
  'Let the group choose your profile picture for ten minutes.',
  'Send a message to the third person in your chat list saying “hello stranger”.'
]

export default {
  info: {
    name: 'dare',
    alias: ['dares'],
    desc: 'Get a random dare',
    usage: '{prefix}dare'
  },

  async execute(ctx) {
    return ctx.reply(`🔥 *Dare*\n\n${pick(DARES)}`)
  }
}
