import { http } from '../../src/utils/http.js'

export default {
  info: {
    name: 'define',
    alias: ['dictionary', 'meaning'],
    desc: 'Look up a word in the dictionary',
    usage: '{prefix}define <word>',
    example: '{prefix}define serendipity'
  },

  async execute(ctx) {
    const word = ctx.text?.split(/\s+/)[0]
    if (!word) return ctx.reply(`📖 Which word?\nExample: ${ctx.prefix}define serendipity`)

    const res = await http.get(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
    )
    const entry = Array.isArray(res.data) ? res.data[0] : null
    if (!entry) return ctx.reply(`❌ No definition found for *${word}*.`)

    const meanings = (entry.meanings || []).slice(0, 3).map((meaning) => {
      const definitions = (meaning.definitions || [])
        .slice(0, 2)
        .map((item) => `   • ${item.definition}`)
        .join('\n')
      return `${meaning.partOfSpeech ? `*${meaning.partOfSpeech}*\n` : ''}${definitions}`
    })

    return ctx.reply(
      [
        `📖 *${entry.word}*`,
        entry.phonetic ? `🗣️ ${entry.phonetic}` : '',
        '',
        meanings.join('\n\n')
      ]
        .filter(Boolean)
        .join('\n')
    )
  }
}
