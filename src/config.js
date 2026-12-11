import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const ROOT_DIR = path.resolve(__dirname, '..')
dotenv.config({ path: path.join(ROOT_DIR, '.env') })

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const prune = (value) => {
  if (Array.isArray(value)) return value
  if (!isPlainObject(value)) return value

  const out = {}
  for (const [key, child] of Object.entries(value)) {
    if (child === undefined || child === null) continue
    const cleaned = prune(child)
    if (cleaned === undefined) continue
    if (isPlainObject(cleaned) && Object.keys(cleaned).length === 0) continue
    out[key] = cleaned
  }
  return out
}

const deepMerge = (...sources) => {
  const out = {}
  for (const source of sources) {
    if (!isPlainObject(source)) continue
    for (const [key, value] of Object.entries(source)) {
      if (isPlainObject(value)) {
        out[key] = deepMerge(isPlainObject(out[key]) ? out[key] : {}, value)
      } else if (value !== undefined) {
        out[key] = value
      }
    }
  }
  return out
}

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return {}
  }
}

const env = process.env
const asBool = (value, fallback = false) => {
  if (value === undefined || value === '') return fallback
  return ['1', 'true', 'yes', 'on', 'y'].includes(String(value).toLowerCase())
}
const asNumber = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

// Some shells (Termux/Acode, etc.) export PREFIX as a filesystem path. Ignore
// those ambient values so they never become the command prefix.
const isPathLike = (value) => /[\\/]/.test(String(value ?? ''))
const pickPrefix = () => {
  if (env.ALX_PREFIX !== undefined) return env.ALX_PREFIX
  if (env.BOT_PREFIX !== undefined) return env.BOT_PREFIX
  if (env.PREFIX !== undefined && !isPathLike(env.PREFIX)) return env.PREFIX
  return undefined
}

const defaults = {
  bot: {
    name: 'ALx-MD',
    version: '3.0.0',
    prefix: '.',
    auth: 'pairing',
    privateMode: true,
    timezone: 'Asia/Kolkata',
    markOnline: true,
    waVersion: null
  },
  owner: {
    number: '',
    name: 'DebaTej'
  },
  features: {
    autoRead: false,
    autoTyping: false,
    rejectCalls: false,
    antilinkDefault: false,
    welcomeDefault: false,
    goodbyeDefault: false,
    warnLimit: 3
  },
  limits: {
    cooldown: 3000,
    messageDelay: 1000,
    maxRetries: 3,
    maxMediaMb: 64
  },
  api: {
    ytCookie: '',
    igCookie: '',
    githubToken: '',
    aiModel: 'openai',
    aiImageModel: 'flux'
  },
  log: {
    level: 'info'
  },
  paths: {
    session: 'auth',
    data: 'data',
    commands: 'commands'
  }
}

const legacy = readJson(path.join(ROOT_DIR, 'config.json'))
const runtimePath = path.join(ROOT_DIR, 'data', 'settings.json')
let runtime = readJson(runtimePath)

const envConfig = prune({
  bot: {
    name: env.BOT_NAME,
    version: env.BOT_VERSION,
    prefix: pickPrefix(),
    auth: env.AUTH_MODE,
    privateMode: env.PRIVATE_MODE !== undefined ? asBool(env.PRIVATE_MODE) : undefined,
    timezone: env.BOT_TIMEZONE ?? env.TIMEZONE,
    markOnline: env.MARK_ONLINE !== undefined ? asBool(env.MARK_ONLINE) : undefined,
    waVersion: env.WA_VERSION
      ? env.WA_VERSION.split(/[.,\s]+/).map(Number).filter(Number.isFinite)
      : undefined
  },
  owner: {
    number: env.OWNER_NUMBER,
    name: env.OWNER_NAME
  },
  features: {
    autoRead: env.FEATURE_AUTOREAD !== undefined ? asBool(env.FEATURE_AUTOREAD) : undefined,
    autoTyping: env.FEATURE_AUTOTYPING !== undefined ? asBool(env.FEATURE_AUTOTYPING) : undefined,
    rejectCalls: env.FEATURE_REJECT_CALLS !== undefined ? asBool(env.FEATURE_REJECT_CALLS) : undefined,
    antilinkDefault:
      env.FEATURE_ANTILINK_DEFAULT !== undefined ? asBool(env.FEATURE_ANTILINK_DEFAULT) : undefined,
    welcomeDefault:
      env.FEATURE_WELCOME_DEFAULT !== undefined ? asBool(env.FEATURE_WELCOME_DEFAULT) : undefined,
    goodbyeDefault:
      env.FEATURE_GOODBYE_DEFAULT !== undefined ? asBool(env.FEATURE_GOODBYE_DEFAULT) : undefined,
    warnLimit: env.WARN_LIMIT !== undefined ? asNumber(env.WARN_LIMIT, 3) : undefined
  },
  limits: {
    cooldown: env.COMMAND_COOLDOWN !== undefined ? asNumber(env.COMMAND_COOLDOWN, 3000) : undefined,
    messageDelay:
      env.MESSAGE_DELAY !== undefined ? asNumber(env.MESSAGE_DELAY, 1000) : undefined,
    maxRetries: env.MAX_RETRIES !== undefined ? asNumber(env.MAX_RETRIES, 3) : undefined,
    maxMediaMb: env.MAX_MEDIA_MB !== undefined ? asNumber(env.MAX_MEDIA_MB, 64) : undefined
  },
  api: {
    ytCookie: env.YT_COOKIE,
    igCookie: env.IG_COOKIE,
    githubToken: env.GITHUB_TOKEN,
    aiModel: env.AI_MODEL,
    aiImageModel: env.AI_IMAGE_MODEL
  },
  log: {
    level: env.LOG_LEVEL
  },
  paths: {
    session: env.SESSION_DIR,
    data: env.DATA_DIR,
    commands: env.COMMANDS_DIR
  }
})

let merged = deepMerge(defaults, legacy, envConfig, runtime)

const resolvePaths = () => {
  merged.paths = {
    session: path.resolve(ROOT_DIR, merged.paths?.session || 'auth'),
    data: path.resolve(ROOT_DIR, merged.paths?.data || 'data'),
    commands: path.resolve(ROOT_DIR, merged.paths?.commands || 'commands')
  }
}
resolvePaths()

const ensureDataDir = () => {
  fs.mkdirSync(merged.paths.data, { recursive: true })
}

const writeRuntime = () => {
  ensureDataDir()
  const tmp = `${runtimePath}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(runtime, null, 2)}\n`)
  fs.renameSync(tmp, runtimePath)
}

const rebuild = () => {
  merged = deepMerge(defaults, legacy, envConfig, runtime)
  resolvePaths()
  for (const key of Object.keys(config)) delete config[key]
  Object.assign(config, merged)
}

const get = (key, fallback) => {
  if (!key) return merged
  const value = key.split('.').reduce((obj, part) => obj?.[part], merged)
  return value === undefined ? fallback : value
}

const set = (key, value) => {
  const parts = key.split('.')
  if (parts.some((part) => !part || part === '__proto__' || part === 'constructor')) {
    throw new Error(`Invalid setting key: ${key}`)
  }
  const last = parts.pop()
  let target = runtime
  for (const part of parts) {
    if (!isPlainObject(target[part])) target[part] = {}
    target = target[part]
  }
  target[last] = value
  writeRuntime()
  rebuild()
  return value
}

const setMany = (patch = {}) => {
  for (const [key, value] of Object.entries(patch)) set(key, value)
  return merged
}

const reload = () => {
  runtime = readJson(runtimePath)
  rebuild()
  return merged
}

const getPrefixes = () => {
  const raw = get('bot.prefix', '.')
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((prefix) => String(prefix).trim()).filter(Boolean))]
  }

  const text = String(raw ?? '').trim()
  if (!text) return []

  // "|" always separates multiple prefixes. A lone punctuation mark such as
  // "," is treated as a single prefix. Comma/space separation is only used
  // when the value contains more than one character.
  let parts
  if (text.includes('|')) parts = text.split('|')
  else if (text.length > 1 && /[,\s]/.test(text)) parts = text.split(/[,\s]+/)
  else parts = [text]

  const prefixes = parts.map((prefix) => prefix.trim()).filter(Boolean)
  if (!prefixes.length || prefixes.some((prefix) => prefix.toLowerCase() === 'none')) {
    return []
  }
  return [...new Set(prefixes)]
}

const digits = (value) => String(value ?? '').replace(/\D/g, '').replace(/^0+/, '')

const getOwnerNumbers = () => {
  const raw = get('owner.numbers') ?? get('owner.number') ?? ''
  const values = Array.isArray(raw) ? raw : String(raw).split(/[,\s]+/)
  return [...new Set(values.map(digits).filter(Boolean))]
}

const isPrivate = () => Boolean(get('bot.privateMode', true))

export const config = {}
Object.assign(config, merged)

export const settings = {
  get,
  set,
  setMany,
  reload,
  save: writeRuntime,
  all: () => merged,
  getPrefixes,
  getOwnerNumbers,
  isPrivate,
  paths: () => merged.paths,
  root: ROOT_DIR
}

export default settings
