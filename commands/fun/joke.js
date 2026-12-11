import { http } from '../../src/utils/http.js'
import { pick } from '../../src/utils/format.js'

const FALLBACK = [
  'Why do programmers prefer dark mode? Because light attracts bugs. 🐛',
  'I told my computer I needed a break, and it said “no problem, I will go to sleep.”',
  'Why did the developer go broke? Because they used up all their cache.',
  'There are 10 types of people: those who understand binary and those who do not.',
  'Why was the JavaScript developer sad? Because they did not know how to null their feelings.',
  'A SQL query walks into a bar, approaches two tables, and asks: “May I join you?”',
  'Why do Java developers wear glasses? Because they do not C#.',
  'Debugging: being the detective in a crime movie where you are also the murderer.'
]

export default {
  info: {
    name: 'joke',
    alias: ['funny'],
    desc: 'Get a random joke',
    usage: '{prefix}joke'
  },

  async execute(ctx) {
    try {
      const res = await http.get(
        'https://v2.jokeapi.dev/joke/Any',
        {
          params: {
            blacklistFlags: 'nsfw,religious,political,racist,sexist,explicit',
            type: 'single'
          }
        }
      )
      const joke = res.data?.joke || res.data?.setup && `${res.data.setup}\n\n${res.data.delivery}`
      if (joke) return ctx.reply(`😂 *Joke*\n\n${joke}`)
    } catch {
      // fall through to local jokes
    }
    return ctx.reply(`😂 *Joke*\n\n${pick(FALLBACK)}`)
  }
}
