/**
 * Testes de sistema da sessão e da área do cliente (fluxos principais):
 * RF002 - Realizar logout, RF017 - Alterar senha inicial e RF016 - Acompanhar status da ordem de serviço.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF002-01, CT-RF017-01 e CT-RF016-01).
 */
const {
  abrirNavegador, entrar, esperarPagina, clicar, preencher, lerTexto, lerJanela, tirarPrint,
  tokenDoAdmin, criarCliente, criarVeiculo, criarServico, abrirOrdem, mudarStatus,
  trocarSenhaInicial, sufixoUnico, ADMIN, URL_SISTEMA,
} = require('./apoio');

describe('RF002, RF017 e RF016 - Sessão e área do cliente', () => {
  let navegador;
  let token;

  // Um navegador para todos os testes do arquivo. Aqui ninguém entra no beforeAll:
  // cada teste entra com o seu usuário (Administrador ou um Cliente novo).
  beforeAll(async () => {
    navegador = await abrirNavegador();
    token = await tokenDoAdmin();
  });

  afterAll(async () => {
    await navegador.quit();
  });

  test('CT-RF002-01: logout encerra a sessão', async () => {
    await entrar(navegador, ADMIN.email, ADMIN.senha);
    await esperarPagina(navegador, '/ordens-servico');
    await clicar(navegador, 'Sair');

    // Volta para I_Login.
    const endereco = await esperarPagina(navegador, '/login');

    // Sem sessão, abrir uma tela do Administrador leva de volta ao login.
    await navegador.get(`${URL_SISTEMA}/ordens-servico`);
    const enderecoSemSessao = await esperarPagina(navegador, '/login');

    await tirarPrint(navegador, 'CT-RF002-01');
    expect(endereco).toContain('/login');
    expect(enderecoSemSessao).toContain('/login');
  });

  test('CT-RF017-01: cliente troca a senha inicial no primeiro acesso', async () => {
    const cliente = await criarCliente(token);

    await entrar(navegador, cliente.email, cliente.senha);
    await esperarPagina(navegador, '/primeiro-acesso');
    await preencher(navegador, '#novaSenha', 'minhaSenha9');
    await preencher(navegador, '#confirmacao', 'minhaSenha9');
    await clicar(navegador, 'Salvar');

    // IS_SenhaAlterada
    expect(await lerJanela(navegador)).toBe('Senha alterada com sucesso!');
    await clicar(navegador, 'OK');

    // Vai para I_DashboardCliente ("Olá, <primeiro nome>").
    await esperarPagina(navegador, '/cliente');
    const titulo = await lerTexto(navegador, 'h1');

    await tirarPrint(navegador, 'CT-RF017-01');
    expect(titulo).toContain('Olá');
  });

  test('CT-RF016-01: cliente acompanha a ordem em andamento', async () => {
    const cliente = await criarCliente(token);
    await trocarSenhaInicial(cliente);
    const veiculo = await criarVeiculo(token, cliente.id);
    const servicoId = await criarServico(token, `Revisão ${sufixoUnico()}`, 200);
    const ordemId = await abrirOrdem(token, { clienteId: cliente.id, veiculoId: veiculo.id }, [servicoId]);
    await mudarStatus(token, ordemId, 'EM_ANDAMENTO');

    await entrar(navegador, cliente.email, cliente.senha);
    await esperarPagina(navegador, '/cliente');
    await clicar(navegador, 'Acompanhar ordem de serviço');
    await esperarPagina(navegador, '/cliente/ordens');

    // I_AcompanhamentoOrdemServico mostra o veículo e o status atual.
    const detalhe = await lerTexto(navegador, '.painel-cartao');

    await tirarPrint(navegador, 'CT-RF016-01');
    expect(detalhe).toContain(veiculo.placa);
    expect(detalhe).toContain('Em andamento');
  });
});
