import { normalizeJid } from '../../src/utils/message.js'

export default {
  info: {
    name: 'jid',
    alias: ['myjid', 'id'],
    desc: 'Show JID details for debugging',
    usage: '{prefix}jid'
  },

  async execute(ctx) {
    return ctx.reply(
      [
        '╭━━━〔 JID INFO 〕━━━⬣',
        `┃ ✦ Chat JID : ${ctx.jid}`,
        `┃ ✦ Chat type : ${ctx.isGroup ? 'group' : 'direct'}`,
        `┃ ✦ Sender JID : ${ctx.sender.jid || '-'}`,
        `┃ ✦ Sender PN : ${ctx.sender.pnJid || '-'}`,
        `┃ ✦ Sender LID : ${ctx.sender.lidJid || '-'}`,
        `┃ ✦ Phone : ${ctx.sender.phone || '-'}`,
        `┃ ✦ Push name : ${ctx.pushName || '-'}`,
        `┃ ✦ Owner : ${ctx.isOwner ? 'yes' : 'no'}`,
        `┃ ✦ Group name : ${ctx.chatName || '-'}`,
        '╰━━━━━━━━━━━━━━⬣'
      ].join('\n')
    )
  }
}
