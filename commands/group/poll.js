export default {
  info: {
    name: 'poll',
    alias: ['vote'],
    desc: 'Create a WhatsApp poll',
    usage: '{prefix}poll Question | Option 1 | Option 2',
    example: '{prefix}poll Best language? | JavaScript | Python | Rust',
    groupOnly: true
  },

  async execute(ctx) {
    const parts = ctx.text.split('|').map((part) => part.trim()).filter(Boolean)
    if (parts.length < 3) {
      return ctx.reply(
        `📊 Use this format:\n${ctx.prefix}poll Question | Option 1 | Option 2\nExample: ${ctx.prefix}poll Best language? | JavaScript | Python`
      )
    }
    const [question, ...options] = parts
    if (options.length > 12) return ctx.reply('❌ WhatsApp polls support at most 12 options.')

    await ctx.send({
      poll: {
        name: question,
        values: options,
        selectableCount: 1
      }
    })
    return null
  }
}
