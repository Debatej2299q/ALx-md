import { evaluateExpression, formatExpressionResult } from '../../src/utils/math.js'
import { extractQuotedText } from '../../src/utils/message.js'
import { settings } from '../../src/config.js'

export default {
  info: {
    name: 'calc',
    alias: ['calculate', 'math'],
    desc: 'Safely evaluate a math expression',
    usage: '{prefix}calc <expression>',
    example: '{prefix}calc (12 + 8) * 3 / 2'
  },

  async execute(ctx) {
    const expression = ctx.text || extractQuotedText(ctx.m)
    if (!expression) {
      return ctx.reply(`🧮 Give me an expression.\nExample: ${ctx.prefix}calc (50 * 2) / 4`)
    }
    try {
      const result = evaluateExpression(expression)
      return ctx.reply(
        [
          '╭━━━〔 🧮 CALCULATOR 〕━━━⬣',
          `┃ ✦ Expression : ${expression}`,
          `┃ ✦ Result : *${formatExpressionResult(result)}*`,
          '╰━━━━━━━━━━━━━━⬣',
          '',
          `> ${settings.get('bot.name', 'ALx-MD')}`
        ].join('\n')
      )
    } catch (error) {
      return ctx.reply(`❌ Invalid expression: ${error.message}\nUse numbers and + - * / % ^ ( ).`)
    }
  }
}
