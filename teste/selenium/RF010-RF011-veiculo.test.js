/**
 * Testes de sistema do cadastro de veículos (fluxos principais):
 * RF010 - Cadastrar veículo e RF011 - Consultar veículo.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF010-01 e CT-RF011-01).
 */
const {
  abrirNavegador, entrar, esperarPagina, clicar, preencher, selecionar, lerTexto, lerJanela,
  tirarPrint, tokenDoAdmin, criarCliente, criarVeiculo, gerarPlaca, ADMIN, URL_SISTEMA,
} = require('./apoio');

describe('RF010 e RF011 - Veículos', () => {
  let navegador;
  let token;

  /**
   * Digita o texto na busca da listagem de veículos e clica em "Pesquisar".
   *
   * @param {string} texto Placa ou nome do cliente.
   * @returns {Promise<void>}
   */
  async function pesquisar(texto) {
    await preencher(navegador, 'input[type="search"]', texto);
    await clicar(navegador, 'Pesquisar');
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

  // Cada teste começa na listagem de veículos.
  beforeEach(async () => {
    await navegador.get(`${URL_SISTEMA}/veiculos`);
  });

  test('CT-RF010-01: cadastro de veículo válido', async () => {
    const cliente = await criarCliente(token);
    const placa = gerarPlaca();

    await clicar(navegador, 'Novo veículo');
    await selecionar(navegador, 'select[name="clienteId"]', cliente.nome);
    await preencher(navegador, 'input[name="placa"]', placa);
    await preencher(navegador, 'input[name="marca"]', 'Fiat');
    await preencher(navegador, 'input[name="modelo"]', 'Argo');
    await preencher(navegador, 'input[name="ano"]', '2021');
    await preencher(navegador, 'input[name="quilometragem"]', '30000');
    await clicar(navegador, 'Salvar');

    // IS_VeiculoCadastrado
    expect(await lerJanela(navegador)).toBe('Veículo cadastrado com sucesso!');
    await clicar(navegador, 'OK');

    // O veículo aparece na listagem com o dono.
    await esperarPagina(navegador, '/veiculos');
    await pesquisar(placa);
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF010-01');
    expect(tabela).toContain(placa);
    expect(tabela).toContain(cliente.nome);
  });

  test('CT-RF011-01: pesquisa por placa', async () => {
    const cliente = await criarCliente(token);
    const veiculo = await criarVeiculo(token, cliente.id);

    await pesquisar(veiculo.placa);
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF011-01');
    expect(tabela).toContain(veiculo.placa);
    expect(tabela).toContain(cliente.nome);
  });
});
