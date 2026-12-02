const { execFileSync, spawnSync } = require('child_process');
const path = require('path');
const { calculate, operations } = require('../calculator');

const CLI = path.join(__dirname, '..', 'calculator.js');

describe('addition', () => {
  test.each([
    [2, 3, 5],
    [-2, -3, -5],
    [-2, 5, 3],
    [0, 0, 0],
    [1.5, 2.25, 3.75],
  ])('%p + %p = %p', (a, b, expected) => {
    expect(operations.addition(a, b)).toBe(expected);
  });

  test('0.1 + 0.2 é aproximadamente 0.3', () => {
    expect(operations.addition(0.1, 0.2)).toBeCloseTo(0.3);
  });
});

describe('subtraction', () => {
  test.each([
    [10, 4, 6],
    [4, 10, -6],
    [-5, -5, 0],
    [5, 0, 5],
    [2.5, 0.5, 2],
  ])('%p - %p = %p', (a, b, expected) => {
    expect(operations.subtraction(a, b)).toBe(expected);
  });
});

describe('multiplication', () => {
  test.each([
    [45, 2, 90],
    [-3, 4, -12],
    [-3, -4, 12],
    [7, 0, 0],
    [1.5, 2, 3],
  ])('%p * %p = %p', (a, b, expected) => {
    expect(operations.multiplication(a, b)).toBe(expected);
  });
});

describe('division', () => {
  test.each([
    [20, 5, 4],
    [10, 4, 2.5],
    [-9, 3, -3],
    [-9, -3, 3],
    [0, 5, 0],
  ])('%p / %p = %p', (a, b, expected) => {
    expect(operations.division(a, b)).toBe(expected);
  });

  test('divisão por zero lança erro', () => {
    expect(() => operations.division(5, 0)).toThrow('Divisão por zero');
  });

  test('0 / 0 também lança erro', () => {
    expect(() => operations.division(0, 0)).toThrow('Divisão por zero');
  });
});

describe('novas operações', () => {
  test.each([
    [10, 3, 1],
    [-10, 3, -1],
    [0, 3, 0],
  ])('modulo de %p por %p é %p', (a, b, expected) => {
    expect(operations.modulo(a, b)).toBe(expected);
  });

  test('modulo por zero lança erro', () => {
    expect(() => operations.modulo(1, 0)).toThrow('Módulo por zero');
    expect(() => calculate(0, '%', 0)).toThrow('Módulo por zero');
  });

  test('potência aceita expoentes negativos e fracionários', () => {
    expect(operations.power(2, -2)).toBe(0.25);
    expect(calculate(9, 'exponentiation', 0.5)).toBe(3);
    expect(calculate(2, '^', 3)).toBe(8);
    expect(calculate(2, '**', 3)).toBe(8);
  });

  test('potência rejeita resultados não reais ou não finitos', () => {
    expect(() => operations.power(-1, 0.5)).toThrow('Resultado inválido');
    expect(() => calculate(0, 'power', -1)).toThrow('Resultado inválido');
    expect(() => calculate(1e308, 'power', 2)).toThrow('Resultado inválido');
  });

  test('raiz quadrada aceita zero e números positivos', () => {
    expect(operations.squareRoot(0)).toBe(0);
    expect(calculate('9', 'squareRoot')).toBe(3);
    expect(operations.squareRoot(2)).toBeCloseTo(Math.SQRT2);
  });

  test('raiz quadrada rejeita número negativo, inválido ou operando extra', () => {
    expect(() => operations.squareRoot(-1)).toThrow('Raiz quadrada de número negativo');
    expect(() => calculate('abc', 'squareRoot')).toThrow('Entrada numérica inválida');
    expect(() => calculate(9, 'squareRoot', 2)).toThrow('apenas um número');
  });
});

describe('calculate', () => {
  test('exemplos da imagem', () => {
    expect(calculate(2, '+', 3)).toBe(5);
    expect(calculate(10, '-', 4)).toBe(6);
    expect(calculate(45, '*', 2)).toBe(90);
    expect(calculate(20, '/', 5)).toBe(4);
  });

  test('aceita nomes e alias "x"', () => {
    expect(calculate(1, 'addition', 2)).toBe(3);
    expect(calculate(5, 'subtraction', 2)).toBe(3);
    expect(calculate(3, 'multiplication', 3)).toBe(9);
    expect(calculate(3, 'x', 3)).toBe(9);
    expect(calculate(8, 'division', 2)).toBe(4);
  });

  test('aceita strings numéricas', () => {
    expect(calculate('2', '+', '3.5')).toBe(5.5);
  });

  test('rejeita operação desconhecida', () => {
    expect(() => calculate(1, 'desconhecida', 2)).toThrow('Operação não suportada');
  });

  test.each([['abc'], [''], [' '], ['NaN'], ['Infinity']])(
    'rejeita entrada numérica inválida %p',
    (bad) => {
      expect(() => calculate(bad, '+', 1)).toThrow('Entrada numérica inválida');
      expect(() => calculate(1, '+', bad)).toThrow('Entrada numérica inválida');
    }
  );

  test('divisão por zero via calculate', () => {
    expect(() => calculate(1, '/', 0)).toThrow('Divisão por zero');
  });

  test('números grandes', () => {
    expect(calculate(1e15, '+', 1e15)).toBe(2e15);
  });
});

describe('CLI', () => {
  const run = (...args) => spawnSync('node', [CLI, ...args], { encoding: 'utf8' });

  test('imprime o resultado', () => {
    expect(execFileSync('node', [CLI, '45', '*', '2'], { encoding: 'utf8' }).trim()).toBe('90');
  });

  test('divisão por zero sai com código 1 e mensagem', () => {
    const r = run('1', '/', '0');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Divisão por zero');
  });

  test('argumentos ausentes mostram uso', () => {
    const r = run('1', '+');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Uso:');
  });

  test('entrada inválida sai com código 1', () => {
    const r = run('a', '+', '1');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Entrada numérica inválida');
  });

  test.each([
    [['10', '%', '3'], '1'],
    [['2', 'power', '3'], '8'],
    [['9', 'squareRoot'], '3'],
  ])('executa nova operação %p', (args, expected) => {
    const r = run(...args);
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe(expected);
  });

  test.each([
    [['1', '%', '0'], 'Módulo por zero'],
    [['-1', 'squareRoot'], 'Raiz quadrada de número negativo'],
    [['-1', 'power', '0.5'], 'Resultado inválido'],
    [['9', 'squareRoot', '2'], 'apenas um número'],
  ])('reporta erro para %p', (args, message) => {
    const r = run(...args);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain(message);
  });
});
