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
    expect(() => calculate(1, '%', 2)).toThrow('Operação não suportada');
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
});
