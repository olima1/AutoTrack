/**
 * Testes de sistema do cadastro de clientes (fluxos principais):
 * RF007 - Cadastrar cliente, RF008 - Consultar cliente, RF009 - Alterar cliente e RF018 - Excluir cliente.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF007-01, CT-RF008-01, CT-RF009-01 e CT-RF018-01).
 */
const {
  abrirNavegador, entrar, esperarPagina, esperarValor, clicar, preencher, botaoDaLinha,
  lerTexto, lerJanela, tirarPrint, tokenDoAdmin, criarCliente, gerarCpf, sufixoUnico,
  ADMIN, URL_SISTEMA,
} = require('./apoio');

describe('RF007, RF008, RF009 e RF018 - Clientes', () => {
  let navegador;
  let token;

  /**
   * Digita o texto na busca da listagem de clientes e clica em "Pesquisar".
   *
   * @param {string} texto Parte do nome ou do CPF.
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

  // Cada teste começa na listagem de clientes.
  beforeEach(async () => {
    await navegador.get(`${URL_SISTEMA}/clientes`);
  });

  test('CT-RF007-01: cadastro de cliente válido', async () => {
    const sufixo = sufixoUnico();
    const nome = `Cliente Novo ${sufixo}`;

    await clicar(navegador, 'Novo cliente');
    await preencher(navegador, 'input[name="nome"]', nome);
    await preencher(navegador, 'input[name="cpf"]', gerarCpf());
    await preencher(navegador, 'input[name="telefone"]', '35999990000');
    await preencher(navegador, 'input[name="email"]', `novo${sufixo}@teste.com`);
    await preencher(navegador, 'input[name="senha"]', 'senha1234');
    await clicar(navegador, 'Salvar');

    // IS_ClienteCadastrado
    expect(await lerJanela(navegador)).toBe('Cliente cadastrado com sucesso!');
    await clicar(navegador, 'OK');

    // O cliente novo aparece na listagem.
    await esperarPagina(navegador, '/clientes');
    await pesquisar(nome);
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF007-01');
    expect(tabela).toContain(nome);
  });

  test('CT-RF008-01: pesquisa por nome', async () => {
    const cliente = await criarCliente(token);

    await pesquisar(cliente.nome);
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF008-01');
    expect(tabela).toContain(cliente.nome);
  });

  test('CT-RF009-01: alteração do telefone', async () => {
    const cliente = await criarCliente(token);

    await pesquisar(cliente.nome);
    await (await botaoDaLinha(navegador, cliente.nome, 'Editar')).click();
    await esperarValor(navegador, 'input[name="nome"]', cliente.nome);
    await preencher(navegador, 'input[name="telefone"]', '35988887777');
    await clicar(navegador, 'Salvar');

    // IS_ClienteAlterado
    expect(await lerJanela(navegador)).toBe('Cliente alterado com sucesso!');
    await clicar(navegador, 'OK');

    // A listagem mostra o telefone novo, formatado como (35) 98888-7777.
    await esperarPagina(navegador, '/clientes');
    await pesquisar(cliente.nome);
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF009-01');
    expect(tabela).toContain('98888-7777');
  });

  test('CT-RF018-01: exclusão confirmada', async () => {
    const cliente = await criarCliente(token);

    await pesquisar(cliente.nome);
    await (await botaoDaLinha(navegador, cliente.nome, 'Excluir')).click();

    // A confirmação mostra o nome do cliente.
    expect(await lerJanela(navegador)).toContain(cliente.nome);
    await clicar(navegador, 'Confirmar exclusão');

    // IS_ClienteExcluido
    expect(await lerJanela(navegador)).toBe('Cliente excluído com sucesso!');
    await clicar(navegador, 'OK');

    // O cliente some da listagem pesquisada.
    const mensagem = await lerTexto(navegador, '.vazio');
    await tirarPrint(navegador, 'CT-RF018-01');
    expect(mensagem).toBe('Nenhum cliente encontrado.');
  });
});
