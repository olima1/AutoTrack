/**
 * Testes de sistema do RF014 - Alterar ordem de serviço.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF014-01 a CT-RF014-04).
 */
const {
  abrirNavegador, entrar, preencher, lerTexto, lerJanela, esperarPagina, esperarValor,
  clicar, selecionar, marcarServico, botaoDaLinha, tirarPrint, tokenDoAdmin,
  criarCliente, criarVeiculo, criarServico, abrirOrdem, mudarStatus, sufixoUnico,
  By, ADMIN, URL_SISTEMA,
} = require('./apoio');

describe('RF014 - Alterar ordem de serviço', () => {
  let navegador;
  let token;

  /**
   * Pré-condição de todos os casos: uma ordem "Aberta" com um serviço de R$ 150,00,
   * para um cliente e um veículo novos (placa única).
   *
   * @returns {Promise<{ veiculo: { id: number, placa: string }, nomeServico: string, ordemId: number }>}
   */
  async function prepararOrdem() {
    const cliente = await criarCliente(token);
    const veiculo = await criarVeiculo(token, cliente.id);
    const nomeServico = `Troca de pastilhas ${sufixoUnico()}`;
    const servicoId = await criarServico(token, nomeServico, 150);
    const ordemId = await abrirOrdem(token, { clienteId: cliente.id, veiculoId: veiculo.id }, [servicoId]);
    return { veiculo, nomeServico, ordemId };
  }

  /**
   * Filtra a listagem pela placa, clica em "Editar" e espera o formulário carregar.
   *
   * @param {string} placa Placa do veículo da ordem.
   * @returns {Promise<void>}
   */
  async function abrirEdicao(placa) {
    await preencher(navegador, '#placa', placa);
    await clicar(navegador, 'Filtrar');
    await (await botaoDaLinha(navegador, placa, 'Editar')).click();
    await esperarValor(navegador, '#status', 'ABERTA');
  }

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

  // Cada teste começa na listagem de ordens de serviço.
  beforeEach(async () => {
    await navegador.get(`${URL_SISTEMA}/ordens-servico`);
  });

  test('CT-RF014-01: muda o status e inclui um serviço', async () => {
    const { veiculo } = await prepararOrdem();
    const nomeNovo = `Troca de óleo ${sufixoUnico()}`;
    await criarServico(token, nomeNovo, 80.5);

    await abrirEdicao(veiculo.placa);
    await selecionar(navegador, '#status', 'Em andamento');
    await marcarServico(navegador, nomeNovo);
    await clicar(navegador, 'Salvar');

    // IS_OrdemServicoAlterada
    expect(await lerJanela(navegador)).toBe('Ordem de serviço alterada com sucesso!');
    await clicar(navegador, 'OK');

    // Na listagem: status novo e total recalculado (150,00 + 80,50).
    await esperarPagina(navegador, '/ordens-servico');
    await preencher(navegador, '#placa', veiculo.placa);
    await clicar(navegador, 'Filtrar');
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF014-01');
    expect(tabela).toContain('Em andamento');
    expect(tabela).toContain('230,50');
  });

  test('CT-RF014-02: ordem concluída não pode ser editada', async () => {
    const { veiculo, ordemId } = await prepararOrdem();
    // Regra 1: de "Aberta" só se chega em "Concluída" passando por "Em andamento".
    await mudarStatus(token, ordemId, 'EM_ANDAMENTO');
    await mudarStatus(token, ordemId, 'CONCLUIDA');

    await preencher(navegador, '#placa', veiculo.placa);
    await clicar(navegador, 'Filtrar');
    const botao = await botaoDaLinha(navegador, veiculo.placa, 'Editar');

    await tirarPrint(navegador, 'CT-RF014-02');
    expect(await botao.isEnabled()).toBe(false);
  });

  test('CT-RF014-03: ordem sem nenhum serviço', async () => {
    const { veiculo, nomeServico } = await prepararOrdem();

    await abrirEdicao(veiculo.placa);
    await marcarServico(navegador, nomeServico); // desmarca o único serviço
    await clicar(navegador, 'Salvar');

    // IE_OrdemServicoSemServico (vem da API, no modal)
    const mensagem = await lerJanela(navegador);
    await tirarPrint(navegador, 'CT-RF014-03');
    expect(mensagem).toBe('Selecione ao menos um serviço.');
  });

  test('CT-RF014-04: lista de status só oferece as mudanças permitidas', async () => {
    const { veiculo } = await prepararOrdem();

    await abrirEdicao(veiculo.placa);
    const opcoes = await navegador.findElements(By.css('#status option'));
    const textos = await Promise.all(opcoes.map((opcao) => opcao.getText()));

    // Regra 1: "Aberta" só pode ir para "Em andamento".
    await tirarPrint(navegador, 'CT-RF014-04');
    expect(textos).toEqual(['Aberta', 'Em andamento']);
  });
});
