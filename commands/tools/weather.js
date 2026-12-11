import { http } from '../../src/utils/http.js'
import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'weather',
    alias: ['w', 'climate'],
    desc: 'Get current weather for a city',
    usage: '{prefix}weather <city>',
    example: '{prefix}weather Mumbai'
  },

  async execute(ctx) {
    const city = ctx.text
    if (!city) return ctx.reply(`🌦️ Which city?\nExample: ${ctx.prefix}weather Mumbai`)

    const res = await http.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`)
    const current = res.data?.current_condition?.[0]
    const area = res.data?.nearest_area?.[0]
    if (!current || !area) return ctx.reply(`❌ I could not find weather for *${city}*.`)

    const location = [area.areaName?.[0]?.value, area.country?.[0]?.value].filter(Boolean).join(', ')
    return ctx.reply(
      [
        '╭━━━〔 WEATHER 〕━━━⬣',
        `┃ ✦ Location : ${location || city}`,
        `┃ ✦ Condition : ${current.weatherDesc?.[0]?.value || 'unknown'}`,
        `┃ ✦ Temp : ${current.temp_C}°C / ${current.temp_F}°F`,
        `┃ ✦ Feels like : ${current.FeelsLikeC}°C`,
        `┃ ✦ Humidity : ${current.humidity}%`,
        `┃ ✦ Wind : ${current.windspeedKmph} km/h`,
        `┃ ✦ Visibility : ${current.visibility} km`,
        '╰━━━━━━━━━━━━━━⬣',
        '',
        `> ${settings.get('bot.name', 'ALx-MD')}`
      ].join('\n')
    )
  }
}
