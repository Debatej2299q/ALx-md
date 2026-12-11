import { runtime, timeIn } from '../../src/utils/format.js'
import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'uptime',
    alias: ['up'],
    desc: 'How long the bot has been running',
    usage: '{prefix}uptime'
  },

  async execute(ctx) {
    const started = new Date(Date.now() - process.uptime() * 1000)
    return ctx.reply(
      [
        '╭━━━〔 UPTIME 〕━━━⬣',
        `┃ ✦ Runtime : ${runtime(process.uptime())}`,
        `┃ ✦ Started : ${timeIn(settings.get('bot.timezone', 'Asia/Kolkata'), started)}`,
        `┃ ✦ Now : ${timeIn(settings.get('bot.timezone', 'Asia/Kolkata'))}`,
        '╰━━━━━━━━━━━━━━⬣'
      ].join('\n')
    )
  }
}
