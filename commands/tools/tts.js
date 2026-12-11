import { http } from '../../src/utils/http.js'
import { extractQuotedText } from '../../src/utils/message.js'

const LANGS = /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/

export default {
  info: {
    name: 'tts',
    alias: ['say'],
    desc: 'Convert text into a voice message',
    usage: '{prefix}tts <lang> <text>',
    example: '{prefix}tts en Hello from ALx-MD'
  },

  async execute(ctx) {
    let args = [...ctx.args]
    let lang = 'en'
    if (args[0] && LANGS.test(args[0])) {
      lang = args.shift().toLowerCase()
    }
    const text = (args.join(' ') || extractQuotedText(ctx.m)).slice(0, 200)
    if (!text) return ctx.reply(`🔊 Give me text to speak.\nExample: ${ctx.prefix}tts en Hello`)

    const res = await http.get('https://translate.google.com/translate_tts', {
      params: {
        ie: 'UTF-8',
        q: text,
        tl: lang,
        client: 'tw-ob'
      },
      responseType: 'arraybuffer',
      headers: {
        Referer: 'https://translate.google.com/',
        'User-Agent': 'Mozilla/5.0'
      }
    })
    const buffer = Buffer.from(res.data)
    if (!buffer.length || buffer.length < 1000) {
      return ctx.reply('❌ Voice generation failed. Try a shorter text or another language code.')
    }
    return ctx.send({ audio: buffer, mimetype: 'audio/mpeg', ptt: false })
  }
}
