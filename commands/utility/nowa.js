export default {
  info: {
    name: 'nowa',
    alias: ['wanumber', 'checkwa'],
    desc: 'Check which numbers are registered on WhatsApp',
    usage: '{prefix}nowa <numbers>',
    example: '{prefix}nowa 919876543210 919812345678',
    cooldown: 5000
  },

  async execute(ctx) {
    const numbers = [...new Set(
      String(ctx.text || '')
        .split(/[\s,]+/)
        .map((value) => value.replace(/\D/g, ''))
        .filter((value) => value.length >= 7 && value.length <= 15)
    )].slice(0, 20)

    if (!numbers.length) {
      return ctx.reply(`📱 Give me phone numbers with country codes.\nExample: ${ctx.prefix}nowa 919876543210 919812345678`)
    }

    const results = await ctx.sock.onWhatsApp(...numbers.map((number) => `${number}@s.whatsapp.net`))
    const found = []
    const missing = []

    for (const number of numbers) {
      const result = results?.find((item) => String(item.jid || '').startsWith(number))
      if (result?.exists) found.push(number)
      else missing.push(number)
    }

    return ctx.reply(
      [
        `📱 *WhatsApp number check*`,
        '',
        `✅ On WhatsApp (${found.length})`,
        found.length ? found.map((number) => `• +${number}`).join('\n') : '• none',
        '',
        `❌ Not found (${missing.length})`,
        missing.length ? missing.map((number) => `• +${number}`).join('\n') : '• none'
      ].join('\n')
    )
  }
}
