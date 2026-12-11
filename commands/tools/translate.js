import { http } from '../../src/utils/http.js'
import { extractQuotedText } from '../../src/utils/message.js'

const LANGS = /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/

export default {
  info: {
    name: 'translate',
    alias: ['tr'],
    desc: 'Translate text between languages',
    usage: '{prefix}translate <lang> <text>',
    example: '{prefix}translate es Good morning'
  },

  async execute(ctx) {
    let args = [...ctx.args]
    let target = 'en'
    if (args[0] && LANGS.test(args[0])) {
      target = args.shift().toLowerCase()
    }
    const text = args.join(' ') || extractQuotedText(ctx.m)
    if (!text) {
      return ctx.reply(`🌐 Give me text to translate.\nExample: ${ctx.prefix}translate es Good morning`)
    }

    const res = await http.get('https://translate.googleapis.com/translate_a/single', {
      params: {
        client: 'gtx',
        sl: 'auto',
        tl: target,
        dt: 't',
        q: text.slice(0, 4000)
      }
    })
    const translated = Array.isArray(res.data?.[0])
      ? res.data[0].map((part) => part?.[0] || '').join('')
      : ''
    if (!translated) return ctx.reply('❌ Translation failed. Try again in a moment.')

    const detected = res.data?.[2] || 'auto'
    return ctx.reply(
      [
        '╭━━━〔 TRANSLATE 〕━━━⬣',
        `┃ ✦ From : ${detected}`,
        `┃ ✦ To : ${target}`,
        '╰━━━━━━━━━━━━━━⬣',
        '',
        translated
      ].join('\n')
    )
  }
}
