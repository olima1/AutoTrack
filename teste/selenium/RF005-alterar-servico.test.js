/**
 * Testes de sistema do RF005 - Alterar serviço.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF005-01 a CT-RF005-03).
 */
const {
  abrirNavegador, entrar, preencher, lerTexto, esperarPagina,
  tirarPrint, tokenDoAdmin, criarServico, sufixoUnico, ADMIN, URL_SISTEMA,
  clicar, botaoDaLinha, esperarValor, lerJanela, By
} = require('./apoio');

describe('RF005 - Alterar serviço', () => {
  let navegador;
  let token;
  let nome;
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

  beforeEach(async () => {
    await navegador.get(`${URL_SISTEMA}/servicos`);
    const sufixo = sufixoUnico();
    nome = `Revisão ${sufixo}`;
    await criarServico(token, nome, 140);
    await preencher(navegador, 'input[type="search"]', nome);     // acha o serviço na listagem
    await (await botaoDaLinha(navegador, nome, 'Editar')).click();
    await esperarValor(navegador, 'input[name="nome"]', nome);    // espera os dados carregarem
  });

  test('CT-RF005-01: Alteração válida', async () => {
    await preencher(navegador, 'input[name="preco"]', '350.00');
    await clicar(navegador, 'Salvar');

    expect(await lerJanela(navegador)).toBe('Serviço alterado com sucesso!');
    await clicar(navegador, 'OK');

    await esperarPagina(navegador, '/servicos');
    await preencher(navegador, 'input[type="search"]', nome);
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF005-01');
    expect(tabela).toContain('350,00');
  });

  test('CT-RF005-02: Nome vazio', async () => {
    await preencher(navegador, 'input[name="nome"]', '');
    await clicar(navegador, 'Salvar');

    const mensagem = await lerTexto(navegador, '.alerta-erro');
    expect(mensagem).toBe('Preencha todos os campos obrigatórios.');

    await tirarPrint(navegador, 'CT-RF005-02');
    const camposDestacados = await navegador.findElements(By.css('.campo-erro'));
    expect(camposDestacados.length).toBe(1);
  });

  test('CT-RF005-03: Nome de outro serviço', async () => {
    const sufixo = sufixoUnico();
    await criarServico(token, `Lavagem ${sufixo}`, 50);

    await preencher(navegador, 'input[name="nome"]', `Lavagem ${sufixo}`);
    await clicar(navegador, 'Salvar');

    await tirarPrint(navegador, 'CT-RF005-03');
    const mensagem = await lerJanela(navegador);
    expect(mensagem).toBe('Já existe um serviço com este nome.');
  });
});
