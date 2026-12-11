import { db } from '../../src/database.js'
import { settings } from '../../src/config.js'
import { mention, truncate } from '../../src/utils/format.js'
import { resolveTarget } from '../../src/utils/target.js'
import { resolveParticipant } from '../../src/utils/permissions.js'

export default {
  info: {
    name: 'warn',
    alias: ['warns'],
    desc: 'Warn, list or reset group warnings',
    usage: '{prefix}warn @user [reason] | {prefix}warn list | {prefix}warn reset @user',
    groupOnly: true,
    adminOnly: true
  },

  async execute(ctx) {
    const action = String(ctx.args[0] || '').toLowerCase()
    const metadata = await ctx.getGroupMetadata()
    const warnLimit = Math.max(1, Number(settings.get('features.warnLimit', 3)) || 3)

    if (action === 'list') {
      const warnings = db.getWarns(ctx.jid)
      const rows = Object.entries(warnings)
        .filter(([, value]) => value?.count)
        .slice(0, 30)
        .map(([jid, value]) => `• ${mention(jid)} : ${value.count}/${warnLimit}`)
      return ctx.reply(
        rows.length
          ? `⚠️ *Group warnings*\n\n${rows.join('\n')}`
          : '✨ Nobody has any warnings in this group.'
      )
    }

    if (action === 'reset' || action === 'clear') {
      const target = resolveTarget(ctx, 1)
      if (!target) return ctx.reply(`♻️ Mention the member whose warnings you want to reset.\nExample: ${ctx.prefix}warn reset @user`)
      const participantJid = resolveParticipant(metadata, target) || target
      db.resetWarn(ctx.jid, participantJid)
      return ctx.reply(`♻️ Warnings reset for ${mention(participantJid)}.`, { mentions: [participantJid] })
    }

    const target = resolveTarget(ctx)
    if (!target) {
      return ctx.reply(
        `⚠️ Mention or reply to a member.\nExample: ${ctx.prefix}warn @user spamming\n\nUse ${ctx.prefix}warn list to see all warnings.`
      )
    }

    const participantJid = resolveParticipant(metadata, target) || target
    const reason = ctx.args.slice(1).join(' ').trim() || 'no reason given'
    const count = db.addWarn(ctx.jid, participantJid, reason)
    const text = [
      `⚠️ *Warning issued*`,
      `Member: ${mention(participantJid)}`,
      `Reason: ${truncate(reason, 120)}`,
      `Warnings: *${count}/${warnLimit}*`,
      count >= warnLimit ? `\n🚨 This member has reached the warning limit.` : ''
    ]
      .filter(Boolean)
      .join('\n')
    return ctx.reply(text, { mentions: [participantJid] })
  }
}
