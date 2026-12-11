export default {
  info: {
    name: 'ping',
    alias: ['latency'],
    desc: 'Measure the bot response time',
    usage: '{prefix}ping'
  },

  async execute(ctx) {
    const start = Date.now()
    const sent = await ctx.send('🏓 Pinging...')
    const latency = Date.now() - start
    const text = `🏓 *Pong!*\nLatency: *${latency} ms*`
    try {
      return await ctx.sock.sendMessage(ctx.jid, { text, edit: sent.key })
    } catch {
      return ctx.reply(text)
    }
  }
}
