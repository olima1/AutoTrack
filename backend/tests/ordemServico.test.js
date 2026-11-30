jest.mock('../src/repositories/ordemServico.repository');
jest.mock('../src/repositories/veiculo.repository');
jest.mock('../src/repositories/servico.repository');
const { ErroNegocio, ErroValidacao } = require('../src/erros');
const { calcularValorTotal, validarTransicaoStatus, podeSerExcluida, abrir } = require('../src/services/ordemServico.service');
const ordemServicoRepository = require('../src/repositories/ordemServico.repository');
const veiculoRepository = require('../src/repositories/veiculo.repository');
const servicoRepository = require('../src/repositories/servico.repository');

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

test('abrir copia o preço do catálogo e soma o total', async () => {
  ordemServicoRepository.existeOrdemNaoConcluida.mockResolvedValue(false);
  veiculoRepository.buscarPorId.mockResolvedValue({
    id: 1, clienteId: 1
  });
  servicoRepository.buscarPorIds.mockResolvedValue([
    { id: 1, preco: '150.00' }, { id: 2, preco: '80.50' }
  ]);
  await abrir({ clienteId: 1, veiculoId: 1, servicosIds: [1, 2] });
  expect(ordemServicoRepository.inserir).toHaveBeenCalledWith(
    expect.objectContaining({ valorTotal: 230.5 }),
    [{ servicoId: 1, precoCobrado: 150 }, { servicoId: 2, precoCobrado: 80.5 }],
  );
});