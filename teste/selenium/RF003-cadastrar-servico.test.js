/**
 * Testes de sistema do RF003 - Cadastrar serviço.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF003-01 a CT-RF003-03).
 */
const {
  abrirNavegador, entrar, clicar, preencher, lerTexto, lerJanela, esperarPagina,
  tirarPrint, tokenDoAdmin, criarServico, sufixoUnico, By, ADMIN, URL_SISTEMA,
} = require('./apoio');

describe('RF003 - Cadastrar serviço', () => {
  let navegador;
  let token;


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
    await clicar(navegador, 'Novo serviço');
    await esperarPagina(navegador, '/servicos/novo');
  });

  test('CT-RF003-01: cadastro válido aparece na listagem', async () => {
    const nome = `Alinhamento ${sufixoUnico()}`;
    await preencher(navegador, 'input[name="nome"]', nome);
    await preencher(navegador, 'textarea[name="descricao"]', 'Alinhamento das rodas dianteiras');
    await preencher(navegador, 'input[name="preco"]', '120.00');
    await clicar(navegador, 'Salvar');

    expect(await lerJanela(navegador)).toBe('Serviço cadastrado com sucesso!');

    await clicar(navegador, 'OK');
    await esperarPagina(navegador, '/servicos');
    await preencher(navegador, 'input[type="search"]', nome);
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF003-01');
    expect(tabela).toContain(nome);
    expect(tabela).toContain('120,00');
  });

  test('CT-RF003-02: campos obrigatórios vazios', async () => {
    await clicar(navegador, 'Salvar');

    const mensagem = await lerTexto(navegador, '.alerta-erro');
    const camposDestacados = await navegador.findElements(By.css('.campo-erro'));

    await tirarPrint(navegador, 'CT-RF003-02');
    expect(mensagem).toBe('Preencha todos os campos obrigatórios.');
    expect(camposDestacados.length).toBe(2);
    expect(await navegador.getCurrentUrl()).toContain('/servicos/novo');
  });

  test('CT-RF003-03: nome já cadastrado, em maiúsculas', async () => {
    const nome = `Balanceamento ${sufixoUnico()}`;
    await criarServico(token, nome, 80);

    await preencher(navegador, 'input[name="nome"]', nome.toUpperCase());
    await preencher(navegador, 'input[name="preco"]', '80.00');
    await clicar(navegador, 'Salvar');

    const mensagem = await lerJanela(navegador);

    await tirarPrint(navegador, 'CT-RF003-03');
    expect(mensagem).toBe('Já existe um serviço com este nome.');
  });
});
