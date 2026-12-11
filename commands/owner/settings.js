import { settings } from '../../src/config.js'

const parseBool = (value) => ['1', 'true', 'yes', 'on', 'enable'].includes(String(value).toLowerCase())

const ALLOWED = {
  'bot.name': { type: 'string', desc: 'display name' },
  'bot.prefix': { type: 'string', desc: 'command prefix' },
  'bot.privateMode': { type: 'bool', desc: 'owner-only mode' },
  'bot.timezone': { type: 'string', desc: 'IANA timezone' },
  'bot.markOnline': { type: 'bool', desc: 'appear online' },
  'owner.name': { type: 'string', desc: 'owner display name' },
  'features.autoRead': { type: 'bool', desc: 'auto read receipts' },
  'features.autoTyping': { type: 'bool', desc: 'typing indicator' },
  'features.rejectCalls': { type: 'bool', desc: 'reject incoming calls' },
  'features.antilinkDefault': { type: 'bool', desc: 'new groups start with antilink' },
  'features.welcomeDefault': { type: 'bool', desc: 'new groups start with welcome' },
  'features.goodbyeDefault': { type: 'bool', desc: 'new groups start with goodbye' },
  'features.warnLimit': { type: 'number', desc: 'warnings before kick' },
  'limits.cooldown': { type: 'number', desc: 'command cooldown (ms)' },
  'limits.messageDelay': { type: 'number', desc: 'message delay (ms)' },
  'limits.maxMediaMb': { type: 'number', desc: 'max download size (MB)' },
  'api.aiModel': { type: 'string', desc: 'text AI model' },
  'api.aiImageModel': { type: 'string', desc: 'image AI model' }
}

const mask = (key, value) => {
  if (/cookie|token|secret/i.test(key)) return value ? '••••••••' : ''
  return value
}

export default {
  info: {
    name: 'settings',
    alias: ['config', 'set'],
    desc: 'View or update runtime settings',
    usage: '{prefix}settings [set <key> <value>]',
    example: '{prefix}settings set features.autoRead true',
    ownerOnly: true
  },

  async execute(ctx) {
    const action = String(ctx.args[0] || '').toLowerCase()

    if (action === 'set') {
      const key = String(ctx.args[1] || '').toLowerCase()
      const raw = ctx.args.slice(2).join(' ')
      const rule = ALLOWED[key]
      if (!rule) {
        return ctx.reply(
          `❌ Unknown setting *${key}*.\n\nAvailable keys:\n${Object.keys(ALLOWED)
            .map((item) => `• ${item}`)
            .join('\n')}`
        )
      }
      if (!raw) return ctx.reply(`✏️ Give me a value for *${key}*.`)

      let value = raw
      if (rule.type === 'bool') value = parseBool(raw)
      if (rule.type === 'number') {
        value = Number(raw)
        if (!Number.isFinite(value)) return ctx.reply('❌ That setting needs a number.')
      }
      settings.set(key, value)
      return ctx.reply(`✅ *${key}* updated to *${String(value)}*.`)
    }

    const shown = Object.keys(ALLOWED).map((key) => {
      const value = settings.get(key)
      return `• ${key} : ${mask(key, value) ?? '-'}`
    })

    return ctx.reply(
      [
        '╭━━━〔 SETTINGS 〕━━━⬣',
        ...shown.map((line) => `┃ ${line}`),
        '╰━━━━━━━━━━━━━━⬣',
        '',
        `Change a value with ${ctx.prefix}settings set <key> <value>`,
        'Secrets (cookies/tokens) are edited in .env only.'
      ].join('\n')
    )
  }
}
