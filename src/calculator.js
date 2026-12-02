#!/usr/bin/env node
/**
 * Calculadora CLI em Node.js
 *
 * Operações suportadas:
 *   - addition       (+)  soma
 *   - subtraction    (-)  subtração
 *   - multiplication (*)  multiplicação
 *   - division       (/)  divisão (divisão por zero é rejeitada)
 *   - modulo         (%)  resto da divisão
 *   - power          (^)  exponenciação
 *   - squareRoot          raiz quadrada
 *
 * Uso:
 *   node src/calculator.js <numero1> <operação> <numero2>
 *   node src/calculator.js 6 multiplication 7
 *   node src/calculator.js 10 / 4
 *   node src/calculator.js 9 squareRoot
 *
 * Operadores aceitos: addition|+, subtraction|-, multiplication|*|x,
 * division|/, modulo|%, power|exponentiation|^|**, squareRoot
 * Obs.: em shells, use "*" entre aspas ou prefira "x"/"multiplication".
 */

const operations = {
  addition: (a, b) => a + b,
  subtraction: (a, b) => a - b,
  multiplication: (a, b) => a * b,
  division: (a, b) => {
    if (b === 0) {
      throw new Error('Divisão por zero não é permitida.');
    }
    return a / b;
  },
  modulo: (a, b) => {
    if (b === 0) {
      throw new Error('Módulo por zero não é permitido.');
    }
    return a % b;
  },
  power: (a, b) => {
    const result = Math.pow(a, b);
    if (!Number.isFinite(result)) {
      throw new Error('Resultado inválido para exponenciação.');
    }
    return result;
  },
  squareRoot: (a) => {
    if (a < 0) {
      throw new Error('Raiz quadrada de número negativo não é permitida.');
    }
    return Math.sqrt(a);
  },
};

const aliases = {
  '+': 'addition',
  '-': 'subtraction',
  '*': 'multiplication',
  x: 'multiplication',
  '/': 'division',
  '%': 'modulo',
  '^': 'power',
  '**': 'power',
  exponentiation: 'power',
};

function parseNumber(value) {
  const n = Number(value);
  if (value === undefined || value.trim() === '' || !Number.isFinite(n)) {
    throw new Error(`Entrada numérica inválida: "${value}".`);
  }
  return n;
}

function calculate(a, operation, b) {
  const name = aliases[operation] || operation;
  const fn = operations[name];
  if (!fn) {
    throw new Error(`Operação não suportada: "${operation}".`);
  }
  if (name === 'squareRoot') {
    if (b !== undefined) {
      throw new Error('Raiz quadrada aceita apenas um número.');
    }
    return fn(parseNumber(String(a)));
  }
  return fn(parseNumber(String(a)), parseNumber(String(b)));
}

function main() {
  const [a, op, b] = process.argv.slice(2);
  if (a === undefined || op === undefined || (b === undefined && op !== 'squareRoot')) {
    console.error('Uso: node src/calculator.js <numero1> <operação> <numero2>');
    console.error('       node src/calculator.js <numero> squareRoot');
    console.error('Operações: addition (+), subtraction (-), multiplication (* ou x), division (/), modulo (%), power (^ ou **), squareRoot');
    process.exit(1);
  }
  try {
    console.log(calculate(a, op, b));
  } catch (err) {
    console.error(`Erro: ${err.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { calculate, operations };
