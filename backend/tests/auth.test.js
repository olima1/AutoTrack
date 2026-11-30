jest.mock('../src/repositories/usuario.repository');
const usuarioRepository = require('../src/repositories/usuario.repository');
const bcrypt = require('bcryptjs');
const { login } = require('../src/services/auth.service');
const { ErroNaoAutenticado, ErroValidacao } = require('../src/erros');

process.env.JWT_SECRET = 'segredo-de-teste';

test('senha correta devolve token e o perfil', async () => {
  usuarioRepository.buscarPorEmail.mockResolvedValue({
    id: 1, perfil: 'ADMINISTRADOR', senha_hash: bcrypt.hashSync('admin123', 4),
  });
  const resposta = await login({ email: 'admin@autotrack.com', senha: 'admin123' });
  expect(resposta.perfil).toBe('ADMINISTRADOR');
});

test('senha incorreta devolve erro não autenticação', async () => {
  usuarioRepository.buscarPorEmail.mockResolvedValue({
    id: 1, perfil: 'ADMINISTRADOR', senha_hash: bcrypt.hashSync('admin123', 4),
  });
  await expect(login({ email: 'admin@autotrack.com', senha: 'errada' })).rejects.toThrow(ErroNaoAutenticado);
});

test('email não cadastrado devolve erro não autenticado', async () => {
  usuarioRepository.buscarPorEmail.mockResolvedValue(null);
  await expect(login({ email: 'emailnovo@gmail', senha: 'admin123' })).rejects.toThrow(ErroNaoAutenticado);
});

test('email vázio devolve erro validação', async () => {
  await expect(login({ email: '', senha: 'admin123' })).rejects.toThrow(ErroValidacao);
});

test('senha vázia devolve erro validação', async () => {
  await expect(login({ email: 'admin@autotrack.com', senha: '' })).rejects.toThrow(ErroValidacao);
});