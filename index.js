import { settings, ROOT_DIR } from './src/config.js'
import { logger } from './src/logger.js'
import { db, flush as flushDatabase } from './src/database.js'
import { registry } from './src/registry.js'
import { loadCommands } from './src/loader.js'
import { startBot, stopBot } from './src/bot.js'
import { runtime } from './src/utils/format.js'

const banner = () => {
  const unique = new Set(registry.commands.values()).size
  const line = '─'.repeat(52)
  console.log(`\n\x1b[36m╭${line}╮\x1b[0m`)
  console.log(`\x1b[36m│\x1b[0m  \x1b[1mALx-MD\x1b[0m  •  Baileys 7 WhatsApp bot`)
  console.log(`\x1b[36m│\x1b[0m  Version : ${settings.get('bot.version', '3.0.0')}`)
  console.log(`\x1b[36m│\x1b[0m  Prefix  : ${settings.getPrefixes().join(', ') || 'none'}`)
  console.log(`\x1b[36m│\x1b[0m  Mode    : ${settings.isPrivate() ? 'private' : 'public'}`)
  console.log(`\x1b[36m│\x1b[0m  Commands: ${unique}`)
  console.log(`\x1b[36m│\x1b[0m  Data    : ${settings.paths().data.replace(ROOT_DIR, '.')}`)
  console.log(`\x1b[36m╰${line}╯\x1b[0m\n`)
}

let shuttingDown = false
let startTime = Date.now()

const shutdown = async (reason) => {
  if (shuttingDown) return
  shuttingDown = true
  logger.info(`Shutting down: ${reason}`)
  try {
    flushDatabase()
  } catch (error) {
    logger.error('Could not flush database:', error.message)
  }
  try {
    await stopBot(reason)
  } catch (error) {
    logger.error('Could not close socket:', error.message)
  }
  logger.info(`Bot stopped after ${runtime((Date.now() - startTime) / 1000)}`)
  process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection:', reason)
})
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception:', error)
})

const main = async () => {
  startTime = Date.now()
  registry.startedAt = startTime
  registry.reload = () => loadCommands(registry)

  await loadCommands(registry)
  banner()

  const ownerNumbers = settings.getOwnerNumbers()
  if (!ownerNumbers.length) {
    logger.warn('OWNER_NUMBER is empty. Owner-only commands will only work from the bot account.')
  }
  if (!settings.getPrefixes().length) {
    logger.warn('No command prefix is configured. Set BOT_PREFIX in .env (for example BOT_PREFIX=.).')
  }

  // Touch the database once so the data folder is created before the first message.
  db.all()

  await startBot()
}

main().catch(async (error) => {
  logger.error('Fatal startup error:', error)
  await shutdown('startup error')
})
