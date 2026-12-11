import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'owner',
    alias: ['creator', 'contact'],
    desc: 'Get the bot owner contact card',
    usage: '{prefix}owner'
  },

  async execute(ctx) {
    const ownerNumber = settings.getOwnerNumbers()[0]
    if (!ownerNumber) {
      return ctx.reply('❌ The owner number is not configured. Set OWNER_NUMBER in .env.')
    }
    const ownerName = settings.get('owner.name', 'Bot Owner')
    const display = `+${ownerNumber}`
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${ownerName}`,
      `N:${ownerName};;;;`,
      `TEL;type=CELL;type=VOICE;waid=${ownerNumber}:${display}`,
      'END:VCARD'
    ].join('\n')

    return ctx.send({
      contacts: {
        displayName: ownerName,
        contacts: [{ vcard }]
      }
    })
  }
}
