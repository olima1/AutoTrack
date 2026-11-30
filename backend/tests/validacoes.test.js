const { cpfValido, emailValido, placaValida, somenteDigitos } = require('../src/utils/validacoes');

describe('cpfValido', () => {
  test('verifica se o cpf é válido', () => {
    expect(cpfValido('12345678909')).toBe(true);
  });

  test('verifica se tem um digito verificador errado', () =>{
    expect(cpfValido('12345679909')).toBe(false);
  });

  test('verifica se tem menos de 11 dígitos', () =>{
    expect(cpfValido('123')).toBe(false);
  });

  test('cpf com digitos iguais', () =>{
    expect(cpfValido('11111111111')).toBe(false);
  });
});

describe('placaValida', () => {
  test('mercosul', () => {
    expect(placaValida('ABC1D23')).toBe(true);
  });

  test('antiga', () =>{
    expect(placaValida('ABC-1234')).toBe(true);
  });

  test('mercosul minusculo', () => {
    expect(placaValida('abc1d23')).toBe(false);
  });

  test('antiga minusculo', () =>{
    expect(placaValida('abc-1234')).toBe(false);
  });

  test('formato errado', () =>{
    expect(placaValida('ab12345')).toBe(false);
  });
});

describe('emailValido', () => {
  test('email correto', () => {
    expect(emailValido('emailvalido@gmail.com')).toBe(true);
  });

  test('email sem @', () => {
    expect(emailValido('emailvalido.com')).toBe(false);
  });

  test('email com espaco', () => {
    expect(emailValido('email valido@gmail.com')).toBe(false);
  });
});

describe('somenteDigitos', () => {
  test('remove pontos e traços do CPF', () => {
    expect(somenteDigitos('123.456.789-09')).toBe('12345678909');
  });

  test('devolve texto vazio quando recebe undefined', () =>{
    expect(somenteDigitos(undefined)).toBe('');
  });
});