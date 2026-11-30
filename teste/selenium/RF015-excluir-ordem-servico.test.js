/**
 * Testes de sistema do RF015 - Excluir ordem de serviço.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF015-01 a CT-RF015-03).
 */
const {
  abrirNavegador, entrar, preencher, lerTexto, lerJanela, esperarPagina, clicar,
  botaoDaLinha, tirarPrint, tokenDoAdmin, criarCliente, criarVeiculo, criarServico,
  abrirOrdem, mudarStatus, sufixoUnico, ADMIN, URL_SISTEMA,
} = require('./apoio');

describe('RF015 - Excluir ordem de serviço', () => {
  let navegador;
  let token;

  /**
   * Pré-condição de todos os casos: uma ordem "Aberta" para um cliente e um veículo novos.
   *
   * @returns {Promise<{ cliente: { nome: string }, veiculo: { placa: string }, ordemId: number }>}
   */
  async function prepararOrdem() {
    const cliente = await criarCliente(token);
    const veiculo = await criarVeiculo(token, cliente.id);
    const servicoId = await criarServico(token, `Troca de pastilhas ${sufixoUnico()}`, 150);
    const ordemId = await abrirOrdem(token, { clienteId: cliente.id, veiculoId: veiculo.id }, [servicoId]);
    return { cliente, veiculo, ordemId };
  }

  /**
   * Filtra a listagem pela placa, deixando só a ordem do veículo.
   *
   * @param {string} placa Placa do veículo da ordem.
   * @returns {Promise<void>}
   */
  async function filtrarPorPlaca(placa) {
    await preencher(navegador, '#placa', placa);
    await clicar(navegador, 'Filtrar');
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

  test('CT-RF015-01: exclusão confirmada', async () => {
    const { cliente, veiculo } = await prepararOrdem();

    await filtrarPorPlaca(veiculo.placa);
    await (await botaoDaLinha(navegador, veiculo.placa, 'Excluir')).click();

    // I_ConfirmacaoExclusaoOrdemServico mostra cliente e placa.
    const confirmacao = await lerJanela(navegador);
    expect(confirmacao).toContain(cliente.nome);
    expect(confirmacao).toContain(veiculo.placa);
    await clicar(navegador, 'Confirmar exclusão');

    // IS_OrdemServicoExcluida
    expect(await lerJanela(navegador)).toBe('Ordem de serviço excluída com sucesso!');
    await clicar(navegador, 'OK');

    // A ordem some da listagem filtrada.
    const mensagem = await lerTexto(navegador, '.vazio');
    await tirarPrint(navegador, 'CT-RF015-01');
    expect(mensagem).toBe('Nenhuma ordem de serviço encontrada.');
  });

  test('CT-RF015-02: exclusão cancelada', async () => {
    const { veiculo } = await prepararOrdem();

    await filtrarPorPlaca(veiculo.placa);
    await (await botaoDaLinha(navegador, veiculo.placa, 'Excluir')).click();
    await clicar(navegador, 'Cancelar');

    const tabela = await lerTexto(navegador, 'table');
    await tirarPrint(navegador, 'CT-RF015-02');
    expect(tabela).toContain(veiculo.placa);
  });

  test('CT-RF015-03: ordem já iniciada não pode ser excluída', async () => {
    const { veiculo, ordemId } = await prepararOrdem();
    await mudarStatus(token, ordemId, 'EM_ANDAMENTO');

    await filtrarPorPlaca(veiculo.placa);
    const botao = await botaoDaLinha(navegador, veiculo.placa, 'Excluir');

    // Regra 1: só a ordem "Aberta" pode ser excluída.
    await tirarPrint(navegador, 'CT-RF015-03');
    expect(await botao.isEnabled()).toBe(false);
  });
});
