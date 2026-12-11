import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { settings } from './config.js'
import { logger } from './logger.js'

const walk = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await walk(full)))
    } else if (entry.isFile() && entry.name.endsWith('.js') && !entry.name.startsWith('_')) {
      files.push(full)
    }
  }
  return files
}

const normalizeInfo = (info, category) => {
  const name = String(info?.name || '').trim().toLowerCase()
  return {
    name,
    alias: [...new Set((Array.isArray(info?.alias) ? info.alias : [])
      .map((value) => String(value).toLowerCase().trim())
      .filter((value) => value && value !== name))],
    category: String(info?.category || category || 'general').toLowerCase(),
    desc: String(info?.desc || '').trim(),
    usage: String(info?.usage || '').trim(),
    example: String(info?.example || '').trim(),
    ownerOnly: Boolean(info?.ownerOnly),
    groupOnly: Boolean(info?.groupOnly),
    adminOnly: Boolean(info?.adminOnly),
    botAdmin: Boolean(info?.botAdmin),
    hidden: Boolean(info?.hidden),
    cooldown: Number.isFinite(Number(info?.cooldown)) ? Number(info.cooldown) : undefined
  }
}

export const loadCommands = async (registry, directory = settings.paths().commands) => {
  const commands = new Map()
  const files = await walk(directory)
  let loaded = 0
  let failed = 0

  logger.info(`Loading commands from ${path.relative(settings.root, directory) || directory}...`)

  for (const file of files) {
    const relative = path.relative(directory, file)
    const parts = relative.split(path.sep)
    const category = parts.length > 1 ? parts[0].toLowerCase() : 'general'
    try {
      const moduleUrl = `${pathToFileURL(file).href}?v=${Date.now()}-${loaded + failed}`
      const module = await import(moduleUrl)
      const command = module.default
      if (!command || typeof command.execute !== 'function' || !command.info?.name) {
        logger.warn(`Skipped ${relative}: missing info.name or execute()`)
        failed += 1
        continue
      }
      command.info = normalizeInfo(command.info, category)
      if (!/^[a-z0-9_-]+$/.test(command.info.name)) {
        logger.warn(`Skipped ${relative}: invalid command name "${command.info.name}"`)
        failed += 1
        continue
      }
      if (command.info.alias.some((alias) => !/^[a-z0-9_-]+$/.test(alias))) {
        command.info.alias = command.info.alias.filter((alias) => /^[a-z0-9_-]+$/.test(alias))
      }

      for (const trigger of [command.info.name, ...command.info.alias]) {
        const existing = commands.get(trigger)
        if (existing && existing !== command) {
          logger.warn(`Trigger "${trigger}" is already registered by "${existing.info.name}"`)
          continue
        }
        commands.set(trigger, command)
      }
      loaded += 1
    } catch (error) {
      failed += 1
      logger.error(`Failed to load ${relative}:`, error)
    }
  }

  registry.commands = commands
  const unique = new Set(commands.values()).size
  logger.info(`Loaded ${unique} commands (${commands.size} triggers, ${failed} failed)`)
  return commands
}

export default loadCommands
