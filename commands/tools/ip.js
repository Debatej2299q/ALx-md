import { http } from '../../src/utils/http.js'

export default {
  info: {
    name: 'ip',
    alias: ['ipinfo'],
    desc: 'Look up IP address or domain information',
    usage: '{prefix}ip [address]',
    example: '{prefix}ip 8.8.8.8'
  },

  async execute(ctx) {
    const target = ctx.text?.trim()
    const url = target
      ? `https://ipapi.co/${encodeURIComponent(target)}/json/`
      : 'https://ipapi.co/json/'
    const res = await http.get(url)
    const data = res.data
    if (!data || data.error) {
      return ctx.reply(`❌ Could not look up *${target || 'your IP'}*${data?.reason ? `: ${data.reason}` : ''}.`)
    }

    return ctx.reply(
      [
        '╭━━━〔 IP LOOKUP 〕━━━⬣',
        `┃ ✦ IP : ${data.ip}`,
        `┃ ✦ City : ${data.city || '-'}`,
        `┃ ✦ Region : ${data.region || '-'}`,
        `┃ ✦ Country : ${data.country_name || '-'} ${data.country_code ? `(${data.country_code})` : ''}`,
        `┃ ✦ ISP : ${data.org || '-'}`,
        `┃ ✦ Timezone : ${data.timezone || '-'}`,
        '╰━━━━━━━━━━━━━━⬣'
      ].join('\n')
    )
  }
}
