const normalize = (input) =>
  String(input)
    .replace(/[×xX]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, '')

const tokenize = (input) => {
  const value = normalize(input)
  if (!value) throw new Error('Empty expression')
  const tokens = []
  let index = 0

  while (index < value.length) {
    const char = value[index]
    if (/\d|\./.test(char)) {
      let number = char
      index += 1
      let dots = char === '.' ? 1 : 0
      while (index < value.length && /[\d.]/.test(value[index])) {
        if (value[index] === '.') dots += 1
        if (dots > 1) throw new Error('Invalid number')
        number += value[index]
        index += 1
      }
      if (number === '.') throw new Error('Invalid number')
      tokens.push({ type: 'number', value: Number(number) })
      continue
    }
    if ('+-*/%^()'.includes(char)) {
      tokens.push({ type: char, value: char })
      index += 1
      continue
    }
    throw new Error(`Unsupported character: ${char}`)
  }
  return tokens
}

export const evaluateExpression = (input) => {
  const tokens = tokenize(input)
  let position = 0

  const peek = () => tokens[position]
  const consume = (type) => {
    const token = tokens[position]
    if (!token || (type && token.type !== type)) throw new Error('Invalid expression')
    position += 1
    return token
  }

  const parsePrimary = () => {
    const token = peek()
    if (!token) throw new Error('Unexpected end of expression')
    if (token.type === 'number') {
      consume('number')
      return token.value
    }
    if (token.type === '(') {
      consume('(')
      const value = parseExpression()
      consume(')')
      return value
    }
    throw new Error('Expected a number or parenthesis')
  }

  const parseUnary = () => {
    const token = peek()
    if (token?.type === '+') {
      consume('+')
      return parseUnary()
    }
    if (token?.type === '-') {
      consume('-')
      return -parseUnary()
    }
    return parsePrimary()
  }

  const parsePower = () => {
    const base = parseUnary()
    if (peek()?.type === '^') {
      consume('^')
      return Math.pow(base, parsePower())
    }
    return base
  }

  const parseTerm = () => {
    let value = parsePower()
    while (peek() && ['*', '/', '%'].includes(peek().type)) {
      const operator = consume().type
      const right = parsePower()
      if ((operator === '/' || operator === '%') && right === 0) {
        throw new Error('Division by zero')
      }
      if (operator === '*') value *= right
      else if (operator === '/') value /= right
      else value %= right
    }
    return value
  }

  const parseExpression = () => {
    let value = parseTerm()
    while (peek() && ['+', '-'].includes(peek().type)) {
      const operator = consume().type
      const right = parseTerm()
      value = operator === '+' ? value + right : value - right
    }
    return value
  }

  const result = parseExpression()
  if (position !== tokens.length) throw new Error('Unexpected token')
  if (!Number.isFinite(result)) throw new Error('Result is not a finite number')
  return result
}

export const formatExpressionResult = (value) => {
  if (Number.isInteger(value)) return String(value)
  const rounded = Number(value.toFixed(10))
  return String(rounded)
}

export default evaluateExpression
