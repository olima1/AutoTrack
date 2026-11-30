/**
 * Testes de sistema do RF013 - Consultar ordem de serviço.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF013-01 e CT-RF013-02).
 */
const {
  abrirNavegador, entrar, preencher, lerTexto, esperarPagina, clicar, tirarPrint,
  tokenDoAdmin, criarCliente, criarVeiculo, criarServico, abrirOrdem, sufixoUnico,
  By, ADMIN, URL_SISTEMA,
} = require('./apoio');

describe('RF013 - Consultar ordem de serviço', () => {
  let navegador;
  let token;

  // Um navegador para todos os testes do arquivo, já logado como Administrador.
  // O token serve para preparar dados pela API.
  beforeAll(async () => {
    navegador = await abrirNavegador();
    await entrar(navegador, ADMIN.email, ADMIN.senha);
    await esperarPagina(navegador, '/ordens-servico');
    token = await tokenDoAdmin();
  });

  afterAll(async () => {
    await navegador.quit();
  });

  // Cada teste começa na listagem de ordens de serviço (passos 1 e 2 do fluxo principal).
  beforeEach(async () => {
    await navegador.get(`${URL_SISTEMA}/ordens-servico`);
  });

  test('CT-RF013-01: filtro por placa mostra só a ordem do veículo', async () => {
    // Pré-condição: uma ordem aberta para um veículo com placa única.
    const cliente = await criarCliente(token);
    const veiculo = await criarVeiculo(token, cliente.id);
    const servicoId = await criarServico(token, `Revisão ${sufixoUnico()}`, 100);
    await abrirOrdem(token, { clienteId: cliente.id, veiculoId: veiculo.id }, [servicoId]);

    await preencher(navegador, '#placa', veiculo.placa);
    await clicar(navegador, 'Filtrar');
    const tabela = await lerTexto(navegador, 'table');
    const linhas = await navegador.findElements(By.css('tbody tr'));

    // Regra 2: a listagem mostra cliente, placa, status e valor total.
    await tirarPrint(navegador, 'CT-RF013-01');
    expect(linhas.length).toBe(1);
    expect(tabela).toContain(veiculo.placa);
    expect(tabela).toContain(cliente.nome);
    expect(tabela).toContain('Aberta');
    expect(tabela).toContain('100,00');
  });

  test('CT-RF013-02: nenhuma ordem encontrada', async () => {
    await preencher(navegador, '#placa', 'ZZZ9Z99');
    await clicar(navegador, 'Filtrar');

    const mensagem = await lerTexto(navegador, '.vazio');
    await tirarPrint(navegador, 'CT-RF013-02');
    expect(mensagem).toBe('Nenhuma ordem de serviço encontrada.');
  });
});
