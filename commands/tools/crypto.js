import { http } from '../../src/utils/http.js'
import { formatNumber } from '../../src/utils/format.js'

const ALIASES = {
  btc: 'bitcoin',
  eth: 'ethereum',
  sol: 'solana',
  bnb: 'binancecoin',
  xrp: 'ripple',
  ada: 'cardano',
  doge: 'dogecoin',
  dot: 'polkadot',
  matic: 'matic-network',
  ltc: 'litecoin',
  trx: 'tron',
  avax: 'avalanche-2',
  shib: 'shiba-inu',
  link: 'chainlink'
}

export default {
  info: {
    name: 'crypto',
    alias: ['price', 'coin'],
    desc: 'Show live cryptocurrency prices',
    usage: '{prefix}crypto [coins]',
    example: '{prefix}crypto btc eth sol'
  },

  async execute(ctx) {
    const requested = ctx.args.length ? ctx.args : ['btc', 'eth', 'sol']
    const ids = requested.map((coin) => ALIASES[coin.toLowerCase()] || coin.toLowerCase())
    const res = await http.get('https://api.coingecko.com/api/v3/simple/price', {
      params: {
        ids: ids.join(','),
        vs_currencies: 'usd',
        include_24hr_change: 'true',
        include_market_cap: 'true'
      }
    })

    const rows = ids.map((id, index) => {
      const data = res.data?.[id]
      if (!data) return `• ${requested[index].toUpperCase()} : not found`
      const change = Number(data.usd_24h_change || 0)
      const arrow = change >= 0 ? '📈' : '📉'
      const sign = change >= 0 ? '+' : ''
      return `• ${requested[index].toUpperCase()} : $${formatNumber(data.usd, 'en-US')} ${arrow} ${sign}${change.toFixed(2)}%`
    })

    return ctx.reply(
      [
        '╭━━━〔 CRYPTO PRICES 〕━━━⬣',
        ...rows.map((row) => `┃ ${row}`),
        '╰━━━━━━━━━━━━━━⬣',
        '',
        '> Data: CoinGecko'
      ].join('\n')
    )
  }
}
