import { settings } from '../../src/config.js'
import { runtime, bytes, timeIn } from '../../src/utils/format.js'

export default {
  info: {
    name: 'alive',
    alias: ['status'],
    desc: 'Quick bot status card',
    usage: '{prefix}alive'
  },

  async execute(ctx) {
    const memory = process.memoryUsage()
    const unique = new Set(ctx.commands.values()).size
    const text = [
      `╭━━━〔 ${settings.get('bot.name', 'ALx-MD')} 〕━━━⬣`,
      '┃ ✦ Status : 🟢 online',
      `┃ ✦ Uptime : ${runtime(process.uptime())}`,
      `┃ ✦ Prefix : ${ctx.prefix}`,
      `┃ ✦ Mode : ${settings.isPrivate() ? '🔒 private' : '🌐 public'}`,
      `┃ ✦ Commands : ${unique}`,
      `┃ ✦ RAM : ${bytes(memory.rss)}`,
      `┃ ✦ Time : ${timeIn(settings.get('bot.timezone', 'Asia/Kolkata'))}`,
      '╰━━━━━━━━━━━━━━⬣',
      '',
      `> ${settings.get('bot.name', 'ALx-MD')} is alive and ready.`
    ].join('\n')

    return ctx.reply(text)
  }
}
