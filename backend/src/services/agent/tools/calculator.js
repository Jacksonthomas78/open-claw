// Minimal safe arithmetic evaluator (+ - * / % ^ parentheses, decimals).
// Deliberately does NOT use eval()/Function() to avoid code injection.

function tokenize(expr) {
  const tokens = [];
  const re = /\s*([0-9]+(?:\.[0-9]+)?|[()+\-*/^%])\s*/y;
  let i = 0;
  while (i < expr.length) {
    re.lastIndex = i;
    const m = re.exec(expr);
    if (!m || m.index !== i) throw new Error(`Unexpected character at position ${i}: "${expr[i]}"`);
    tokens.push(m[1]);
    i = re.lastIndex;
  }
  return tokens;
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }
  peek() {
    return this.tokens[this.pos];
  }
  next() {
    return this.tokens[this.pos++];
  }
  parseExpression() {
    let value = this.parseTerm();
    while (this.peek() === '+' || this.peek() === '-') {
      const op = this.next();
      const rhs = this.parseTerm();
      value = op === '+' ? value + rhs : value - rhs;
    }
    return value;
  }
  parseTerm() {
    let value = this.parseFactor();
    while (this.peek() === '*' || this.peek() === '/' || this.peek() === '%') {
      const op = this.next();
      const rhs = this.parseFactor();
      if (op === '*') value *= rhs;
      else if (op === '/') value /= rhs;
      else value %= rhs;
    }
    return value;
  }
  parseFactor() {
    let value = this.parseUnary();
    while (this.peek() === '^') {
      this.next();
      const rhs = this.parseUnary();
      value **= rhs;
    }
    return value;
  }
  parseUnary() {
    if (this.peek() === '-') {
      this.next();
      return -this.parseUnary();
    }
    return this.parsePrimary();
  }
  parsePrimary() {
    const tok = this.next();
    if (tok === '(') {
      const value = this.parseExpression();
      if (this.next() !== ')') throw new Error('Missing closing parenthesis');
      return value;
    }
    const num = Number(tok);
    if (Number.isNaN(num)) throw new Error(`Unexpected token: "${tok}"`);
    return num;
  }
}

function evaluate(expression) {
  const tokens = tokenize(expression);
  const parser = new Parser(tokens);
  const result = parser.parseExpression();
  if (parser.pos !== tokens.length) throw new Error('Unexpected trailing input');
  return result;
}

export const calculatorTool = {
  id: 'calculator',
  name: 'Calculator',
  description: 'Evaluate a basic arithmetic expression (+ - * / % ^ and parentheses).',
  parameters: {
    type: 'object',
    properties: {
      expression: { type: 'string', description: 'Arithmetic expression, e.g. "(2 + 3) * 4"' },
    },
    required: ['expression'],
  },
  async execute({ expression }) {
    const result = evaluate(expression);
    return { expression, result };
  },
};
