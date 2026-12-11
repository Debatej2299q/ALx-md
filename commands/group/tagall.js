import { sleep } from '../../src/utils/format.js'
import { phoneFromJid } from '../../src/utils/message.js'
import { sameAsBot } from '../../src/utils/permissions.js'

export default {
  info: {
    name: 'tagall',
    alias: ['everyone', 'mentionall'],
    desc: 'Mention every member of the group',
    usage: '{prefix}tagall [message]',
    example: '{prefix}tagall Meeting in 10 minutes',
    groupOnly: true,
    adminOnly: true,
    botAdmin: true,
    cooldown: 10000
  },

  async execute(ctx) {
    const metadata = await ctx.getGroupMetadata()
    const targets = metadata.participants
      .map((participant) => participant.id)
      .filter((jid) => jid && !sameAsBot(ctx.sock, jid))
    if (!targets.length) return ctx.reply('❌ There is nobody to mention.')

    const message = ctx.text || 'Attention everyone!'
    const chunks = []
    for (let index = 0; index < targets.length; index += 40) {
      chunks.push(targets.slice(index, index + 40))
    }

    for (const [index, chunk] of chunks.entries()) {
      const mentions = chunk
        .map((jid) => `@${phoneFromJid(jid)}`)
        .join(' ')
      await ctx.send(`📢 *${message}*\n\n${mentions}`, { mentions: chunk })
      if (index < chunks.length - 1) await sleep(800)
    }
    return null
  }
}
