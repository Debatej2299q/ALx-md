import {
  clearAfkStatus,
  formatAfkDuration,
  getAfkStatus,
  setAfkStatus
} from '../../src/utils/afk.js'

const OFF_WORDS = new Set(['off', 'stop', 'back', 'cancel', 'end', 'clear', '-'])

const displayName = (ctx) => ctx.pushName || ctx.senderName || ''

export default {
  info: {
    name: 'afk',
    alias: ['away', 'brb'],
    desc: 'Set an AFK status and auto-reply when someone mentions you',
    usage: '{prefix}afk [reason]',
    example: '{prefix}afk eating dinner',
    cooldown: 0
  },

  async execute(ctx) {
    const input = String(ctx.text || '').trim()
    const sender = { ...ctx.sender, name: displayName(ctx) }
    const current = getAfkStatus(sender)

    // .afk off / .afk back → clear manually
    if (input && OFF_WORDS.has(input.toLowerCase())) {
      const removed = clearAfkStatus(sender)
      if (!removed) return ctx.reply('ℹ️ You were not AFK.')
      return ctx.reply(`👋 Welcome back! You were AFK for ${formatAfkDuration(removed.since)}.`)
    }

    // .afk with no reason while already away → show the current status
    if (!input && current) {
      return ctx.reply(
        [
          '😴 *You are already AFK.*',
          `📝 Reason : ${current.reason || 'AFK'}`,
          `⏱️ Away for: ${formatAfkDuration(current.since)}`,
          '',
          `Update : ${ctx.prefix}afk <new reason>`,
          `Clear  : ${ctx.prefix}afk off`,
          'Or just send any normal message to clear it.'
        ].join('\n')
      )
    }

    const record = setAfkStatus(sender, input || 'AFK', displayName(ctx))
    return ctx.reply(
      [
        current ? '😴 *AFK updated.*' : '😴 *AFK enabled.*',
        `📝 Reason : ${record.reason}`,
        '⏱️ Since  : just now',
        '',
        'I will let people know when they mention or reply to you.',
        `Clear with ${ctx.prefix}afk off, or just send any normal message.`
      ].join('\n')
    )
  }
}
