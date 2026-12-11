import util from 'node:util'
import { settings } from './config.js'

const LEVELS = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60, silent: 99 }
const COLORS = {
  trace: '\x1b[90m',
  debug: '\x1b[36m',
  info: '\x1b[32m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
  fatal: '\x1b[35m',
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m'
}

const currentLevel = () => {
  const level = String(settings.get('log.level', 'info')).toLowerCase()
  return LEVELS[level] ?? LEVELS.info
}

const stamp = () => {
  const date = new Date()
  const time = date.toLocaleTimeString('en-GB', { hour12: false })
  return `${date.toLocaleDateString('en-CA')} ${time}`
}

const format = (args) =>
  args
    .map((value) => {
      if (typeof value === 'string') return value
      if (value instanceof Error) return value.stack || value.message
      return util.inspect(value, { colors: false, depth: 4, breakLength: 120 })
    })
    .join(' ')

const write = (level, args) => {
  if (LEVELS[level] < currentLevel()) return
  const color = COLORS[level] || COLORS.info
  const label = level.toUpperCase().padEnd(5)
  const line = `${COLORS.dim}${stamp()}${COLORS.reset} ${color}${label}${COLORS.reset} ${format(args)}`
  if (level === 'error' || level === 'fatal') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.log(line)
}

const make = (level) => (...args) => write(level, args)

export const logger = {
  get level() {
    return String(settings.get('log.level', 'info')).toLowerCase()
  },
  trace: make('trace'),
  debug: make('debug'),
  info: make('info'),
  warn: make('warn'),
  error: make('error'),
  fatal: make('fatal'),
  child: () => logger
}

export default logger
