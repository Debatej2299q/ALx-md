import fs from 'node:fs'
import path from 'node:path'
import { settings } from './config.js'
import { logger } from './logger.js'

const databaseDefaults = () => ({
  version: 1,
  createdAt: new Date().toISOString(),
  groups: {},
  users: {},
  warns: {},
  notes: {},
  stats: {
    messages: 0,
    commands: {},
    since: new Date().toISOString()
  }
})

const groupDefaults = () => ({
  antilink: Boolean(settings.get('features.antilinkDefault', false)),
  welcome: Boolean(settings.get('features.welcomeDefault', false)),
  goodbye: Boolean(settings.get('features.goodbyeDefault', false)),
  welcomeText:
    '👋 Welcome {user} to *{group}*!\nYou are member #{count}.\n\n{desc}',
  goodbyeText: '👋 *{user}* has left *{group}*. We will miss you!',
  createdAt: new Date().toISOString()
})

let data = null
let saveTimer = null

const dataDir = () => settings.paths().data
const dataFile = () => path.join(dataDir(), 'database.json')

const load = () => {
  try {
    fs.mkdirSync(dataDir(), { recursive: true })
    const raw = fs.readFileSync(dataFile(), 'utf8')
    const parsed = JSON.parse(raw)
    return {
      ...databaseDefaults(),
      ...parsed,
      groups: parsed?.groups || {},
      users: parsed?.users || {},
      warns: parsed?.warns || {},
      notes: parsed?.notes || {},
      stats: {
        ...databaseDefaults().stats,
        ...(parsed?.stats || {}),
        commands: parsed?.stats?.commands || {}
      }
    }
  } catch {
    return databaseDefaults()
  }
}

const ensure = () => {
  if (!data) data = load()
  return data
}

export const flush = () => {
  if (!data) return
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = null
  }
  try {
    fs.mkdirSync(dataDir(), { recursive: true })
    const tmp = `${dataFile()}.tmp`
    fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`)
    fs.renameSync(tmp, dataFile())
  } catch (error) {
    logger.error('Failed to save database:', error)
  }
}

export const save = () => {
  if (saveTimer) return
  saveTimer = setTimeout(() => {
    saveTimer = null
    flush()
  }, 600)
}

const db = {
  all: () => ensure(),

  getGroup: (jid) => {
    const store = ensure()
    const existing = store.groups[jid] || {}
    return { ...groupDefaults(), ...existing }
  },

  setGroup: (jid, patch = {}) => {
    const store = ensure()
    store.groups[jid] = { ...groupDefaults(), ...(store.groups[jid] || {}), ...patch }
    save()
    return store.groups[jid]
  },

  getUser: (jid) => {
    const store = ensure()
    return {
      jid,
      createdAt: new Date().toISOString(),
      ...(store.users[jid] || {})
    }
  },

  setUser: (jid, patch = {}) => {
    const store = ensure()
    store.users[jid] = { ...(store.users[jid] || {}), ...patch }
    save()
    return store.users[jid]
  },

  getWarns: (groupJid, userJid) => {
    const store = ensure()
    const group = store.warns[groupJid] || {}
    if (userJid) return Number(group[userJid]?.count || 0)
    return group
  },

  addWarn: (groupJid, userJid, reason = '') => {
    const store = ensure()
    if (!store.warns[groupJid]) store.warns[groupJid] = {}
    const current = store.warns[groupJid][userJid] || { count: 0, reasons: [] }
    current.count += 1
    if (reason) current.reasons.push({ reason, at: new Date().toISOString() })
    current.updatedAt = new Date().toISOString()
    store.warns[groupJid][userJid] = current
    save()
    return current.count
  },

  resetWarn: (groupJid, userJid) => {
    const store = ensure()
    if (store.warns[groupJid]) {
      delete store.warns[groupJid][userJid]
      if (!Object.keys(store.warns[groupJid]).length) delete store.warns[groupJid]
      save()
    }
  },

  getAfk: (keys) => {
    const store = ensure()
    const list = Array.isArray(keys) ? keys : [keys]
    for (const key of list) {
      if (key && store.users[key]?.afk) return store.users[key].afk
    }
    return null
  },

  setAfk: (keys, record = {}) => {
    const store = ensure()
    const list = [...new Set((Array.isArray(keys) ? keys : [keys]).filter(Boolean))]
    for (const key of list) {
      store.users[key] = { ...(store.users[key] || {}), afk: { ...record } }
    }
    save()
    return list
  },

  clearAfk: (keys) => {
    const store = ensure()
    const list = [...new Set((Array.isArray(keys) ? keys : [keys]).filter(Boolean))]
    let removed = null
    for (const key of list) {
      const user = store.users[key]
      if (!user?.afk) continue
      if (!removed) removed = user.afk
      delete user.afk
      if (!Object.keys(user).length) delete store.users[key]
    }
    if (removed) save()
    return removed
  },

  incrementCommand: (name) => {
    const store = ensure()
    store.stats.commands[name] = (store.stats.commands[name] || 0) + 1
    save()
  },

  incrementMessages: (count = 1) => {
    const store = ensure()
    store.stats.messages += count
    save()
  },

  stats: () => {
    const store = ensure()
    return {
      ...store.stats,
      groups: Object.keys(store.groups).length,
      users: Object.keys(store.users).length
    }
  }
}

ensure()

export { db, groupDefaults }
export default db
