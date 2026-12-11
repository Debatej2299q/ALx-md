import { db } from '../../src/database.js'
import { extractQuotedText } from '../../src/utils/message.js'

export default {
  info: {
    name: 'goodbye',
    alias: ['setgoodbye'],
    desc: 'Configure goodbye messages',
    usage: '{prefix}goodbye on|off|set <text>',
    groupOnly: true,
    adminOnly: true
  },

  async execute(ctx) {
    const action = String(ctx.args[0] || '').toLowerCase()
    const group = db.getGroup(ctx.jid)

    if (['on', 'enable'].includes(action)) {
      db.setGroup(ctx.jid, { goodbye: true })
      return ctx.reply('✅ Goodbye messages enabled.')
    }
    if (['off', 'disable'].includes(action)) {
      db.setGroup(ctx.jid, { goodbye: false })
      return ctx.reply('✅ Goodbye messages disabled.')
    }
    if (['set', 'text'].includes(action)) {
      const text = ctx.args.slice(1).join(' ').trim() || extractQuotedText(ctx.m)
      if (!text) return ctx.reply(`✏️ Give me the goodbye text.\nExample: ${ctx.prefix}goodbye set Goodbye {user}!`)
      db.setGroup(ctx.jid, { goodbye: true, goodbyeText: text })
      return ctx.reply('✅ Goodbye message updated and enabled.')
    }

    return ctx.reply(
      [
        `👋 *Goodbye messages* : ${group.goodbye ? 'ON' : 'OFF'}`,
        '',
        group.goodbyeText,
        '',
        'Placeholders: {user}, {group}, {count}, {desc}',
        `Use ${ctx.prefix}goodbye on | off | set <text>`
      ].join('\n')
    )
  }
}
