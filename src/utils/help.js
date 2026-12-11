import { settings } from '../config.js'

export const CATEGORY_META = {
  general: { emoji: '⚡', label: 'GENERAL' },
  tools: { emoji: '🧰', label: 'TOOLS' },
  fun: { emoji: '🎮', label: 'FUN' },
  group: { emoji: '👥', label: 'GROUP' },
  downloader: { emoji: '📥', label: 'DOWNLOADERS' },
  owner: { emoji: '👑', label: 'OWNER' },
  utility: { emoji: '🔧', label: 'UTILITY' }
}

export const categoryMeta = (category) =>
  CATEGORY_META[category] || { emoji: '📦', label: String(category || 'OTHER').toUpperCase() }

export const uniqueCommands = (commands) => [...new Set(commands.values())]

export const formatCommandHelp = (command, prefix = '.') => {
  const info = command.info || {}
  const aliases = Array.isArray(info.alias) ? info.alias.filter(Boolean) : []
  const usage = info.usage || `${prefix}${info.name}`
  const permissions = []
  if (info.ownerOnly) permissions.push('owner only')
  if (info.groupOnly) permissions.push('group only')
  if (info.adminOnly) permissions.push('group admin')
  if (info.botAdmin) permissions.push('bot must be admin')

  return [
    `╭━━━〔 ${String(info.name || 'command').toUpperCase()} 〕━━━⬣`,
    `┃ ✦ Category : ${categoryMeta(info.category).label}`,
    `┃ ✦ Usage : ${usage}`,
    info.example ? `┃ ✦ Example : ${info.example}` : '',
    aliases.length ? `┃ ✦ Aliases : ${aliases.join(', ')}` : '',
    info.desc ? `┃ ✦ Info : ${info.desc}` : '',
    permissions.length ? `┃ ✦ Access : ${permissions.join(', ')}` : '┃ ✦ Access : everyone',
    `╰━━━━━━━━━━━━━━⬣`
  ]
    .filter(Boolean)
    .join('\n')
}

export const formatMenu = ({ commands, prefix = '.', isOwner = false, uptime = '', botName = 'ALx-MD', ownerName = '', version = '', mode = '' }) => {
  const unique = uniqueCommands(commands).filter((command) => !command.info?.hidden)
  const visible = unique.filter((command) => isOwner || command.info?.category !== 'owner')
  const grouped = new Map()

  for (const command of visible) {
    const category = command.info?.category || 'general'
    if (!grouped.has(category)) grouped.set(category, [])
    grouped.get(category).push(command)
  }

  const order = ['general', 'tools', 'fun', 'group', 'downloader', 'owner', 'utility']
  const categories = [...grouped.keys()].sort((a, b) => {
    const indexA = order.indexOf(a)
    const indexB = order.indexOf(b)
    return (indexA === -1 ? 99 : indexA) - (indexB === -1 ? 99 : indexB)
  })

  const lines = [
    `╭━━━〔 ${String(botName).toUpperCase()} 〕━━━⬣`,
    `┃ ✦ Owner : ${ownerName || 'not set'}`,
    `┃ ✦ Version : ${version || '3.0.0'}`,
    `┃ ✦ Prefix : ${prefix}`,
    `┃ ✦ Mode : ${mode}`,
    `┃ ✦ Commands : ${visible.length}`,
    `┃ ✦ Uptime : ${uptime}`,
    `╰━━━━━━━━━━━━━━⬣`
  ]

  for (const category of categories) {
    const meta = categoryMeta(category)
    const items = grouped
      .get(category)
      .sort((a, b) => String(a.info.name).localeCompare(String(b.info.name)))
    lines.push('')
    lines.push(`╭─❍ ${meta.emoji} ${meta.label} ❍─╮`)
    for (const command of items) {
      const alias = Array.isArray(command.info.alias) && command.info.alias.length
        ? ` (${command.info.alias.join(', ')})`
        : ''
      lines.push(`┃ ${prefix}${command.info.name}${alias}`)
    }
    lines.push('╰━━━━━━━━━━━━━━⬣')
  }

  lines.push('')
  lines.push(`> Type ${prefix}help <command> for more details`)
  return lines.join('\n')
}

export const defaultPrefix = () => settings.getPrefixes()[0] || '.'
