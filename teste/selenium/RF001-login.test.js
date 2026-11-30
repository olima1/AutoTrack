/**
 * Testes de sistema do RF001 - Realizar login.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF001-01 a CT-RF001-04).
 */
const { abrirNavegador, entrar, esperarPagina, tirarPrint, ADMIN, lerTexto, tokenDoAdmin, criarCliente } = require('./apoio');

describe('RF001 - Realizar login', () => {
  let navegador;

  // Um navegador para todos os testes do arquivo; fecha no final.
  beforeAll(async () => {
    navegador = await abrirNavegador();
  });

  afterAll(async () => {
    await navegador.quit();
  });

  test('CT-RF001-01: Administrador com e-mail e senha corretos vai para as ordens de serviço', async () => {
    await entrar(navegador, ADMIN.email, ADMIN.senha);

    const endereco = await esperarPagina(navegador, '/ordens-servico');
    await tirarPrint(navegador, 'CT-RF001-01');
    expect(endereco).toContain('/ordens-servico');
  });

  test('CT-RF001-02: Administrador com e-mail e senha vazios', async () => {
    await entrar(navegador, '', '');
    const mensagem = await lerTexto(navegador, '.alerta-erro');
    expect(mensagem).toBe('Informe e-mail e senha.');

    await tirarPrint(navegador, 'CT-RF001-02');
    const endereco = await esperarPagina(navegador, '/login')
    expect(endereco).toContain('/login');
  });

  test('CT-RF001-03: Administrador com senha incorreta', async () => {
    await entrar(navegador, ADMIN.email, 'senhaErrada1');

    const mensagem = await lerTexto(navegador, '.alerta-erro');
    expect(mensagem).toBe('E-mail ou senha incorretos.');

    await tirarPrint(navegador, 'CT-RF001-03');
    const endereco = await esperarPagina(navegador, '/login')
    expect(endereco).toContain('/login');
  });

  test('CT-RF001-04: Primeiro acesso', async () => {
    const token = await tokenDoAdmin();
    const cliente = await criarCliente(token);

    await entrar(navegador, cliente.email, cliente.senha);

    const endereco = await esperarPagina(navegador, '/primeiro-acesso');
    expect(endereco).toContain('/primeiro-acesso');
    await tirarPrint(navegador, 'CT-RF001-04');
  });
});
