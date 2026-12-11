import { loadCommands } from '../src/loader.js'
import { registry } from '../src/registry.js'
import { CATEGORY_META } from '../src/utils/help.js'

await loadCommands(registry)
const unique = [...new Set(registry.commands.values())]
const grouped = new Map()
for (const command of unique) {
  const category = command.info.category || 'general'
  if (!grouped.has(category)) grouped.set(category, [])
  grouped.get(category).push(command)
}

const order = ['general', 'tools', 'fun', 'group', 'downloaders', 'downloader', 'owner', 'utility']
const categories = [...grouped.keys()].sort((a, b) => {
  const indexA = order.indexOf(a)
  const indexB = order.indexOf(b)
  return (indexA === -1 ? 99 : indexA) - (indexB === -1 ? 99 : indexB)
})

for (const category of categories) {
  const meta = CATEGORY_META[category] || { emoji: '📦', label: category.toUpperCase() }
  console.log(`\n${meta.emoji} ${meta.label} (${grouped.get(category).length})`)
  for (const command of grouped.get(category).sort((a, b) => a.info.name.localeCompare(b.info.name))) {
    const alias = command.info.alias?.length ? ` [${command.info.alias.join(', ')}]` : ''
    console.log(`  ${command.info.name}${alias} — ${command.info.desc || 'no description'}`)
  }
}

console.log(`\nTotal: ${unique.length} commands / ${registry.commands.size} triggers`)
