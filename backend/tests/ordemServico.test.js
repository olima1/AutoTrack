const { ErroNegocio, ErroValidacao } = require('../src/erros');
const { calcularValorTotal, validarTransicaoStatus, podeSerExcluida } = require('../src/services/ordemServico.service');

describe('calcularValorTotal', () => {
  test('dois serviços', () => {
    expect(calcularValorTotal([{ precoCobrado: '150.00' }, { precoCobrado: '80.50' }])).toBe(230.5);
  });

  test('lista vazia', () => {
    expect(calcularValorTotal([])).toBe(0);
  });

  test('soma centavos', () => {
    expect(calcularValorTotal([{ precoCobrado: '0.1' }, { precoCobrado: '0.2' }])).toBe(0.3);
  });
});

describe('validarTransicaoStatus', () => {
  test('aberta para em andamento', () => {
    expect(() => validarTransicaoStatus('ABERTA', 'EM_ANDAMENTO')).not.toThrow();
  });

  test('em andamento para aguardando peças', () => {
    expect(() => validarTransicaoStatus('EM_ANDAMENTO', 'AGUARDANDO_PECAS')).not.toThrow();
  });

  test('em andamento para concluida', () => {
    expect(() => validarTransicaoStatus('EM_ANDAMENTO', 'CONCLUIDA')).not.toThrow();
  });

  test('aberta para concluida', () => {
    expect(() => validarTransicaoStatus('ABERTA', 'CONCLUIDA')).toThrow(ErroNegocio);
  });

  test('manter o mesmo status', () => {
    expect(() => validarTransicaoStatus('CONCLUIDA', 'CONCLUIDA')).not.toThrow();
  });

  test('status inexistente', () => {
    expect(() => validarTransicaoStatus('EM_ANDAMENTO', '')).toThrow(ErroValidacao);
  });
});

describe('podeSerExcluida', () => {
  test('status: aberta', () => {
    expect(() => podeSerExcluida({ status: 'ABERTA' })).not.toThrow();
  });

  test('status: em andamento', () => {
    expect(() => podeSerExcluida({ status: 'EM_ANDAMENTO' })).toThrow(ErroNegocio);
  });

  test('status: aguardando peças', () => {
    expect(() => podeSerExcluida({ status: 'AGUARDANDO_PECAS' })).toThrow(ErroNegocio);
  });

  test('status: concluido', () => {
    expect(() => podeSerExcluida({ status: 'CONCLUIDA' })).toThrow(ErroNegocio);
  });
});