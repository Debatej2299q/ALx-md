import { createRequire } from 'node:module'
import { settings } from '../../src/config.js'
import { runtime, bytes } from '../../src/utils/format.js'

const require = createRequire(import.meta.url)
const pkg = require('../../package.json')

export default {
  info: {
    name: 'info',
    alias: ['botinfo', 'about'],
    desc: 'Technical information about the bot',
    usage: '{prefix}info'
  },

  async execute(ctx) {
    const unique = new Set(ctx.commands.values()).size
    const baileysVersion = pkg.dependencies?.['@whiskeysockets/baileys'] || '7.2.1'
    const text = [
      '╭━━━〔 BOT INFO 〕━━━⬣',
      `┃ ✦ Name : ${settings.get('bot.name', 'ALx-MD')}`,
      `┃ ✦ Version : ${settings.get('bot.version', '3.0.0')}`,
      `┃ ✦ Baileys : ${baileysVersion}`,
      `┃ ✦ Node : ${process.version}`,
      `┃ ✦ Platform : ${process.platform} ${process.arch}`,
      `┃ ✦ Commands : ${unique}`,
      `┃ ✦ Prefix : ${settings.getPrefixes().join(', ') || 'none'}`,
      `┃ ✦ Uptime : ${runtime(process.uptime())}`,
      `┃ ✦ Memory : ${bytes(process.memoryUsage().rss)}`,
      '╰━━━━━━━━━━━━━━⬣',
      '',
      `© ${new Date().getFullYear()} ${settings.get('owner.name', 'ALx-MD')}`
    ].join('\n')
    return ctx.reply(text)
  }
}
