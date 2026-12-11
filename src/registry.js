export const registry = {
  commands: new Map(),
  sock: null,
  botReady: false,
  startedAt: Date.now(),
  botJid: '',
  version: '3.0.0',
  reload: null
}

export const uniqueCommands = () => [...new Set(registry.commands.values())]

export const commandCount = () => uniqueCommands().length

export default registry
