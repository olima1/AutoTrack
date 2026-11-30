/**
 * Testes de sistema do RF004 - Consultar serviço.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF004-01 a CT-RF004-03).
 */
const {
  abrirNavegador, entrar, preencher, lerTexto, esperarPagina,
  tirarPrint, tokenDoAdmin, criarServico, sufixoUnico, ADMIN, URL_SISTEMA,
  clicar,
  criarVeiculo,
  criarCliente,
  abrirOrdem, botaoDaLinha, esperarValor, lerJanela
} = require('./apoio');

describe('RF006 - Excluir serviço', () => {
  let navegador;
  let token;
  // Um navegador para todos os testes do arquivo, já logado como Administrador.
  // O token serve para preparar dados pela API
  beforeAll(async () => {
    navegador = await abrirNavegador();
    await entrar(navegador, ADMIN.email, ADMIN.senha);
    await esperarPagina(navegador, '/ordens-servico');
    token = await tokenDoAdmin();
  });

  afterAll(async () => {
    await navegador.quit();
  });

  // Cada teste começa na listagem e abre o formulário vazio (passos 1 a 4 do fluxo principal).
  beforeEach(async () => {
    await navegador.get(`${URL_SISTEMA}/servicos`);
  });

  test('CT-RF006-01: Exclusão confirmada', async () => {
    const sufixo = sufixoUnico();
    const nome = `Polimento ${sufixo}`;
    await criarServico(token, nome, 300);
    await preencher(navegador, 'input[type="search"]', nome);

    await (await botaoDaLinha(navegador, nome, 'Excluir')).click();
    expect(await lerJanela(navegador)).toContain(nome);
    await clicar(navegador, 'Confirmar exclusão');

    expect(await lerJanela(navegador)).toBe('Serviço excluído com sucesso!');
    await clicar(navegador,'OK');

    const mensagem = await lerTexto(navegador,'.vazio');
    await tirarPrint(navegador, 'CT-RF006-01');
    expect(mensagem).toBe('Nenhum serviço encontrado.');
  });

  test('CT-RF006-02: Cancelada', async () => {
    const sufixo = sufixoUnico();
    const nome = `Polimento ${sufixo}`;
    await criarServico(token, nome, 300);
    await preencher(navegador, 'input[type="search"]', nome);

    await (await botaoDaLinha(navegador, nome, 'Excluir')).click();
    await clicar(navegador, 'Cancelar');

    await esperarPagina(navegador, '/servicos');
    await preencher(navegador, 'input[type="search"]', nome);
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF006-02');
    expect(tabela).toContain(nome);
  });

  test('CT-RF006-03: Em uso', async () => {
    const sufixo = sufixoUnico();
    const cliente = await criarCliente(token);
    const veiculo = await criarVeiculo(token,cliente.id);
    const nome = `Embreagem ${sufixo}`
    const servicoId =  await criarServico(token, nome, 150);
    await abrirOrdem(token, {clienteId: cliente.id, veiculoId: veiculo.id}, [servicoId]);

    await preencher(navegador, 'input[type="search"]', nome);

    await (await botaoDaLinha(navegador, nome, 'Excluir')).click();
    await clicar(navegador, 'Confirmar exclusão');

    const mensagem = await lerJanela(navegador);
    await tirarPrint(navegador, 'CT-RF006-03');
    expect(mensagem).toBe('Serviço vinculado a ordens de serviço não pode ser excluído.');
  });
});
