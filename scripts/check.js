import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadCommands } from '../src/loader.js'
import { registry } from '../src/registry.js'
import { evaluateExpression } from '../src/utils/math.js'
import { extractText, normalizeJid, parseCommand } from '../src/utils/message.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ignored = new Set(['node_modules', 'auth', 'data', 'logs', '.git'])

const walk = (directory) => {
  const files = []
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue
    const full = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...walk(full))
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(full)
  }
  return files
}

let failures = 0

console.log('1) Syntax check')
for (const file of walk(root)) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' })
  if (result.status !== 0) {
    failures += 1
    console.error(`   ✗ ${path.relative(root, file)}`)
    console.error(result.stderr.trim())
  }
}
console.log(`   checked ${walk(root).length} files`)

console.log('2) Utility checks')
const checks = [
  ['math', () => evaluateExpression('(50 * 2) / 4') === 25],
  ['math precedence', () => evaluateExpression('2 + 3 * 4') === 14],
  ['math power', () => evaluateExpression('2 ^ 3') === 8],
  ['normalizeJid', () => normalizeJid('123:4@s.whatsapp.net') === '123@s.whatsapp.net'],
  ['parseCommand', () => parseCommand('.ping hello', ['.'])?.cmdName === 'ping'],
  ['extractText', () => extractText({ message: { conversation: 'hello' } }) === 'hello']
]
for (const [name, check] of checks) {
  try {
    if (!check()) throw new Error('returned false')
    console.log(`   ✓ ${name}`)
  } catch (error) {
    failures += 1
    console.error(`   ✗ ${name}: ${error.message}`)
  }
}

console.log('3) Command loader')
try {
  await loadCommands(registry)
  const unique = [...new Set(registry.commands.values())]
  const categories = new Map()
  for (const command of unique) {
    const category = command.info.category
    categories.set(category, (categories.get(category) || 0) + 1)
  }
  console.log(`   ✓ ${unique.length} commands / ${registry.commands.size} triggers`)
  console.log(
    `   ${[...categories.entries()].map(([name, count]) => `${name}:${count}`).join('  ')}`
  )
} catch (error) {
  failures += 1
  console.error('   ✗ loader failed:', error)
}

if (failures) {
  console.error(`\n❌ ${failures} check(s) failed`)
  process.exit(1)
}
console.log('\n✅ All checks passed')
