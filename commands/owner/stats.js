import { db } from '../../src/database.js'
import { settings } from '../../src/config.js'
import { runtime, bytes, formatNumber } from '../../src/utils/format.js'

export default {
  info: {
    name: 'stats',
    alias: ['statistics'],
    desc: 'Show command and usage statistics',
    usage: '{prefix}stats',
    ownerOnly: true
  },

  async execute(ctx) {
    const stats = db.stats()
    const top = Object.entries(stats.commands || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count], index) => `┃ ${index + 1}. ${name} : ${formatNumber(count)}`)
    const unique = new Set(ctx.commands.values()).size
    return ctx.reply(
      [
        '╭━━━〔 BOT STATS 〕━━━⬣',
        `┃ ✦ Uptime : ${runtime(process.uptime())}`,
        `┃ ✦ Messages seen : ${formatNumber(stats.messages)}`,
        `┃ ✦ Commands loaded : ${unique}`,
        `┃ ✦ Groups tracked : ${formatNumber(stats.groups)}`,
        `┃ ✦ Users tracked : ${formatNumber(stats.users)}`,
        `┃ ✦ Memory : ${bytes(process.memoryUsage().rss)}`,
        `┃ ✦ Mode : ${settings.isPrivate() ? 'private' : 'public'}`,
        '╰━━━━━━━━━━━━━━⬣',
        '',
        '╭─❍ TOP COMMANDS ❍─╮',
        ...(top.length ? top : ['┃ No commands used yet.']),
        '╰━━━━━━━━━━━━━━⬣'
      ].join('\n')
    )
  }
}
