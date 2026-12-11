import { db } from '../../src/database.js'
import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'antilink',
    alias: ['nolink'],
    desc: 'Automatically remove links from non-admins',
    usage: '{prefix}antilink on|off',
    groupOnly: true,
    adminOnly: true
  },

  async execute(ctx) {
    const action = String(ctx.args[0] || '').toLowerCase()
    const group = db.getGroup(ctx.jid)

    if (!['on', 'off', 'enable', 'disable'].includes(action)) {
      return ctx.reply(
        [
          `🔗 *Antilink* is currently *${group.antilink ? 'ON' : 'OFF'}*`,
          `Warn limit: ${settings.get('features.warnLimit', 3)}`,
          '',
          `Use ${ctx.prefix}antilink on or ${ctx.prefix}antilink off`,
          'I need to be a group admin to delete links.'
        ].join('\n')
      )
    }

    const enabled = ['on', 'enable'].includes(action)
    db.setGroup(ctx.jid, { antilink: enabled })
    return ctx.reply(
      enabled
        ? '✅ Antilink enabled. Links from non-admins will be removed.'
        : '✅ Antilink disabled.'
    )
  }
}
