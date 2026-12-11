import { db } from '../../src/database.js'
import { extractQuotedText } from '../../src/utils/message.js'

export default {
  info: {
    name: 'welcome',
    alias: ['setwelcome'],
    desc: 'Configure welcome messages',
    usage: '{prefix}welcome on|off|set <text>',
    groupOnly: true,
    adminOnly: true
  },

  async execute(ctx) {
    const action = String(ctx.args[0] || '').toLowerCase()
    const group = db.getGroup(ctx.jid)

    if (['on', 'enable'].includes(action)) {
      db.setGroup(ctx.jid, { welcome: true })
      return ctx.reply('✅ Welcome messages enabled.')
    }
    if (['off', 'disable'].includes(action)) {
      db.setGroup(ctx.jid, { welcome: false })
      return ctx.reply('✅ Welcome messages disabled.')
    }
    if (['set', 'text'].includes(action)) {
      const text = ctx.args.slice(1).join(' ').trim() || extractQuotedText(ctx.m)
      if (!text) return ctx.reply(`✏️ Give me the welcome text.\nExample: ${ctx.prefix}welcome set Welcome {user} to {group}!`)
      db.setGroup(ctx.jid, { welcome: true, welcomeText: text })
      return ctx.reply('✅ Welcome message updated and enabled.')
    }

    return ctx.reply(
      [
        `👋 *Welcome messages* : ${group.welcome ? 'ON' : 'OFF'}`,
        '',
        group.welcomeText,
        '',
        'Placeholders: {user}, {group}, {count}, {desc}',
        `Use ${ctx.prefix}welcome on | off | set <text>`
      ].join('\n')
    )
  }
}
