/**
 * Testes de sistema do RF012 - Abrir ordem de serviço.
 * Casos documentados em teste/CASOS-DE-TESTE.md (CT-RF012-01 a CT-RF012-04).
 */
const {
  abrirNavegador, entrar, preencher, lerTexto, esperarPagina,
  tirarPrint, tokenDoAdmin, criarServico, sufixoUnico, ADMIN, URL_SISTEMA,
  clicar, selecionar, marcarServico, lerJanela, criarCliente, criarVeiculo,
  abrirOrdem
} = require('./apoio');


describe('RF012 - Abrir ordem de serviço', () => {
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

  beforeEach(async () => {
    await navegador.get(`${URL_SISTEMA}/ordens-servico`);
  });

  test('CT-RF012-01: abertura válida', async () => {
    const cliente = await criarCliente(token);
    const veiculo = await criarVeiculo(token, cliente.id);
    const sufixo = sufixoUnico();
    const nome1 = `Troca de pastilhas ${sufixo}`;
    const nome2 = `Troca de óleo ${sufixo}`;
    await criarServico(token, nome1, 150);
    await criarServico(token, nome2, 80.5);

    await clicar(navegador, 'Nova ordem de serviço');
    await selecionar(navegador, '#cliente', cliente.nome);
    await selecionar(navegador, '#veiculo', veiculo.placa);
    await marcarServico(navegador, nome1);
    await marcarServico(navegador, nome2);
    await preencher(navegador, '#observacoes', 'Cliente relatou barulho na suspensão.');

    const mensagem = await lerTexto(navegador, '.resumo-total strong');
    expect(mensagem).toContain('230,50');

    await clicar(navegador, 'Abrir ordem de serviço');
    expect(await lerJanela(navegador)).toBe('Ordem de serviço aberta com sucesso!');
    await clicar(navegador, 'OK');

    await esperarPagina(navegador, '/ordens-servico');
    await preencher(navegador, '#placa', veiculo.placa);
    await clicar(navegador, 'Filtrar');
    const tabela = await lerTexto(navegador, 'table');

    await tirarPrint(navegador, 'CT-RF012-01');
    expect(tabela).toContain(veiculo.placa);
    expect(tabela).toContain('Aberta');
    expect(tabela).toContain('230,50');
  });

  test('CT-RF012-02: Cliente sem veículo', async () => {
    const cliente = await criarCliente(token);
    await clicar(navegador, 'Nova ordem de serviço');
    await selecionar(navegador, '#cliente', cliente.nome);

    const mensagem = await lerTexto(navegador, '.alerta-com-acao');
    expect(mensagem).toContain('Cliente sem veículo cadastrado.');

    await clicar(navegador, 'Cadastrar veículo');

    await esperarPagina(navegador, `/veiculos/novo?clienteId=${cliente.id}`);

    const endereco = await esperarPagina(navegador, `/veiculos/novo?clienteId=${cliente.id}`);
    await tirarPrint(navegador, 'CT-RF012-02');
    expect(endereco).toContain('/veiculos/novo');
  });

  test('CT-RF012-03: Nenhum serviço', async () => {
    const cliente = await criarCliente(token);
    const veiculo = await criarVeiculo(token, cliente.id);

    await clicar(navegador, 'Nova ordem de serviço');
    await selecionar(navegador, '#cliente', cliente.nome);
    await selecionar(navegador, '#veiculo', veiculo.placa);

    await clicar(navegador, 'Abrir ordem de serviço');
    const mensagem = await lerJanela(navegador);
    await tirarPrint(navegador, 'CT-RF012-03');
    expect(mensagem).toBe('Selecione ao menos um serviço.');
  });

  test('CT-RF012-04: Veículo com ordem em andamento', async () => {
    const cliente = await criarCliente(token);
    const veiculo = await criarVeiculo(token, cliente.id);
    const sufixo = sufixoUnico();
    const nome1 = `Troca de pastilhas ${sufixo}`;
    const servicoId = await criarServico(token, nome1, 150);
    await abrirOrdem(token, { clienteId: cliente.id, veiculoId: veiculo.id }, [servicoId]);
    await clicar(navegador, 'Nova ordem de serviço');
    await selecionar(navegador, '#cliente', cliente.nome);
    await selecionar(navegador, '#veiculo', veiculo.placa);
    await marcarServico(navegador, nome1);

    await clicar(navegador, 'Abrir ordem de serviço');
    const mensagem = await lerJanela(navegador);
    await tirarPrint(navegador, 'CT-RF012-04');
    expect(mensagem).toBe('Este veículo já possui uma ordem de serviço em andamento.');
  });
});
