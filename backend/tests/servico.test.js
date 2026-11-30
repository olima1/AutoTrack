jest.mock('../src/repositories/servico.repository');
const servicoRepository = require('../src/repositories/servico.repository');
const { ErroValidacao, ErroNegocio } = require('../src/erros');
const { cadastrar, validarDados } = require('../src/services/servico.service');

describe('validarPreco', () => {
  test('preço válido', () => {
    expect(() => validarDados({ nome: 'Troca de óleo', preco: 15.00 })).not.toThrow();
  });

  test('preço zero', () => {
    expect(() => validarDados({ nome: 'Troca de óleo', preco: 0.00 })).toThrow(ErroValidacao);
  });

  test('preço negativo', () => {
    expect(() => validarDados({ nome: 'Troca de óleo', preco: -10.00 })).toThrow(ErroValidacao);
  });
});

test('nome repetido', async () => {
  servicoRepository.buscarPorNome.mockResolvedValue({
    id: 1
  });
  await expect(cadastrar({ nome: 'repetido', descricao: '', preco: 120.00 })).rejects.toThrow(ErroNegocio);
});

test('nome novo', async () => {
  servicoRepository.buscarPorNome.mockResolvedValue(null);
  await cadastrar({ nome: 'nome novo', descricao: '', preco: 120 });
  expect(servicoRepository.inserir).toHaveBeenCalledWith({ nome: 'nome novo', descricao: null, preco: 120 });
});