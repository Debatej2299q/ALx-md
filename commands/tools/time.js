import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'time',
    alias: ['clock'],
    desc: 'Show the current time in a timezone',
    usage: '{prefix}time [timezone]',
    example: '{prefix}time Asia/Kolkata'
  },

  async execute(ctx) {
    const zone = ctx.text?.trim() || settings.get('bot.timezone', 'Asia/Kolkata')
    try {
      const now = new Date()
      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone: zone,
        dateStyle: 'full',
        timeStyle: 'long'
      }).format(now)
      return ctx.reply(
        [
          '╭━━━〔 WORLD CLOCK 〕━━━⬣',
          `┃ ✦ Zone : ${zone}`,
          `┃ ✦ Time : ${formatted}`,
          `┃ ✦ UTC : ${now.toISOString()}`,
          '╰━━━━━━━━━━━━━━⬣'
        ].join('\n')
      )
    } catch {
      return ctx.reply(`❌ Unknown timezone *${zone}*.\nExample: ${ctx.prefix}time Europe/London`)
    }
  }
}
