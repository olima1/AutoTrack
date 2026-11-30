/**
 * Testes de sistema do RF004 - Consultar serviço.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF004-01 a CT-RF004-03).
 */
const {
  abrirNavegador, entrar, preencher, lerTexto, esperarPagina,
  tirarPrint, tokenDoAdmin, criarServico, sufixoUnico, ADMIN, URL_SISTEMA,
} = require('./apoio');

describe('RF004 - Consultar serviço', () => {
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

  test('CT-RF004-01: pesquisa por parte do nome, em minúsculas', async () => {
    const sufixo = sufixoUnico();
    const nome = `Troca de pastilhas ${sufixo}`;
    await criarServico(token, nome, 200);

    await preencher(navegador, 'input[type="search"]', `pastilhas ${sufixo}`);
    const tabela = await lerTexto(navegador, 'table');
  
    await tirarPrint(navegador, 'CT-RF004-01');
    expect(tabela).toContain(nome);
    expect(tabela).toContain('200,00');
  });

  test('CT-RF004-02: nenhum serviço encontrado', async () => {
    await preencher(navegador,'input[type="search"]', 'xyz-inexistente');
    const mensagem = await lerTexto(navegador,'.vazio');

    await tirarPrint(navegador,'CT-RF004-02');
    expect(mensagem).toBe('Nenhum serviço encontrado.')
  });
});
