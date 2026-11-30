/**
 * Funções de apoio dos testes de sistema: abrir o navegador, entrar no sistema,
 * esperar elementos, tirar prints e preparar dados pela API.
 */
const fs = require('fs');
const path = require('path');
const { Builder, By, Key, until } = require('selenium-webdriver');

/** Endereço do frontend (Vite) e da API (Express) rodando na máquina. */
const URL_SISTEMA = 'http://localhost:5173';
const URL_API = 'http://localhost:3001/api';

/** Administrador criado pelo dados-iniciais.sql (README, seção "Como executar"). */
const ADMIN = { email: 'admin@autotrack.com', senha: 'AutoTrackAdmin' };

/** Tempo máximo para esperar um elemento aparecer na tela. */
const ESPERA_MS = 5000;

/** Pasta onde ficam os prints usados no documento dos casos de teste. */
const PASTA_PRINTS = path.join(__dirname, '..', 'prints');

/**
 * Abre o Google Chrome controlado pelo Selenium.
 * O Selenium Manager baixa sozinho o ChromeDriver da versão do Chrome instalado.
 *
 * @returns {Promise<import('selenium-webdriver').WebDriver>} Navegador aberto.
 */
async function abrirNavegador() {
  const navegador = await new Builder().forBrowser('chrome').build();
  await navegador.manage().window().setRect({ width: 1366, height: 900 });
  return navegador;
}

/**
 * Espera um elemento aparecer e ficar visível na tela.
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} seletor Seletor CSS do elemento.
 * @returns {Promise<import('selenium-webdriver').WebElement>} O elemento encontrado.
 */
async function esperarElemento(navegador, seletor) {
  const elemento = await navegador.wait(until.elementLocated(By.css(seletor)), ESPERA_MS);
  await navegador.wait(until.elementIsVisible(elemento), ESPERA_MS);
  return elemento;
}

/**
 * Espera o elemento aparecer e devolve o texto dele.
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} seletor Seletor CSS do elemento.
 * @returns {Promise<string>} Texto visível do elemento.
 */
async function lerTexto(navegador, seletor) {
  const elemento = await esperarElemento(navegador, seletor);
  return elemento.getText();
}

/**
 * Apaga o conteúdo de um campo e digita um valor novo (ou deixa vazio, se o valor for '').
 * Apaga com Ctrl+A e Backspace em vez do clear() do Selenium: o clear() muda o campo
 * sem avisar o React, que continuaria com o valor antigo.
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} seletor Seletor CSS do campo.
 * @param {string} valor Texto a digitar.
 * @returns {Promise<void>}
 */
async function preencher(navegador, seletor, valor) {
  const campo = await esperarElemento(navegador, seletor);
  await campo.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE);
  if (valor !== '') {
    await campo.sendKeys(valor);
  }
}

/**
 * Espera o campo ficar com o valor informado. Serve para os formulários de edição,
 * que mostram os campos vazios e só depois preenchem com os dados vindos da API.
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} seletor Seletor CSS do campo.
 * @param {string} valor Valor esperado no campo.
 * @returns {Promise<void>}
 */
async function esperarValor(navegador, seletor, valor) {
  const campo = await esperarElemento(navegador, seletor);
  await navegador.wait(async () => (await campo.getAttribute('value')) === valor, ESPERA_MS);
}

/**
 * Clica no botão ou link que tem exatamente o texto informado, como "Salvar" ou "Novo serviço".
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} texto Texto do botão ou link.
 * @returns {Promise<void>}
 */
async function clicar(navegador, texto) {
  const xpath = `//*[self::button or self::a][normalize-space()="${texto}"]`;
  const botao = await navegador.wait(until.elementLocated(By.xpath(xpath)), ESPERA_MS);
  await navegador.wait(until.elementIsEnabled(botao), ESPERA_MS);
  await botao.click();
}

/**
 * Encontra o botão (como "Editar" ou "Excluir") na linha da tabela que contém o texto informado.
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} textoDaLinha Texto que identifica a linha, como o nome do serviço ou a placa.
 * @param {string} textoDoBotao Texto do botão dentro da linha.
 * @returns {Promise<import('selenium-webdriver').WebElement>} O botão, para clicar ou ver se está habilitado.
 */
async function botaoDaLinha(navegador, textoDaLinha, textoDoBotao) {
  const linha = `//tr[td[contains(normalize-space(), "${textoDaLinha}")]]`;
  const botao = `//*[self::button or self::a][normalize-space()="${textoDoBotao}"]`;
  return navegador.wait(until.elementLocated(By.xpath(`${linha}${botao}`)), ESPERA_MS);
}

/**
 * Escolhe numa lista (select) a opção que contém o texto informado.
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} seletor Seletor CSS da lista, como "#cliente" ou 'select[name="clienteId"]'.
 * @param {string} texto Parte do texto da opção, como o nome do cliente ou a placa.
 * @returns {Promise<void>}
 */
async function selecionar(navegador, seletor, texto) {
  const lista = await esperarElemento(navegador, seletor);
  const opcao = By.xpath(`./option[contains(normalize-space(), "${texto}")]`);
  await navegador.wait(async () => (await lista.findElements(opcao)).length > 0, ESPERA_MS);
  await (await lista.findElement(opcao)).click();
}

/**
 * Marca ou desmarca o serviço pelo nome na lista de serviços da ordem de serviço.
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} nome Nome do serviço.
 * @returns {Promise<void>}
 */
async function marcarServico(navegador, nome) {
  const caixa = By.xpath(`//label[span[normalize-space()="${nome}"]]/input[@type="checkbox"]`);
  await (await navegador.wait(until.elementLocated(caixa), ESPERA_MS)).click();
}

/**
 * Espera a janela (Modal) aparecer e devolve a mensagem dela, como "Serviço cadastrado com sucesso!".
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @returns {Promise<string>} Texto da mensagem da janela.
 */
async function lerJanela(navegador) {
  return lerTexto(navegador, '.modal p');
}

/**
 * Espera o endereço da página terminar com o caminho informado, como "/servicos".
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} caminho Final esperado do endereço.
 * @returns {Promise<string>} O endereço atual.
 */
async function esperarPagina(navegador, caminho) {
  await navegador.wait(async () => (await navegador.getCurrentUrl()).endsWith(caminho), ESPERA_MS);
  return navegador.getCurrentUrl();
}

/**
 * Abre a tela de login sem sessão anterior, informa e-mail e senha e clica em "Entrar" (RF001).
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} email E-mail digitado.
 * @param {string} senha Senha digitada.
 * @returns {Promise<void>}
 */
async function entrar(navegador, email, senha) {
  // Começa sem sessão: apaga o token que outro teste possa ter deixado no navegador.
  await navegador.get(`${URL_SISTEMA}/login`);
  await navegador.executeScript('window.localStorage.clear();');
  await navegador.navigate().refresh();
  await preencher(navegador, '#email', email);
  await preencher(navegador, '#senha', senha);
  await clicar(navegador, 'Entrar');
}

/**
 * Salva um print da tela na pasta teste/prints, para o documento dos casos de teste.
 *
 * @param {import('selenium-webdriver').WebDriver} navegador Navegador aberto.
 * @param {string} nome Nome do arquivo, sem extensão (use o ID do caso, como "CT-RF001-01").
 * @returns {Promise<void>}
 */
async function tirarPrint(navegador, nome) {
  fs.mkdirSync(PASTA_PRINTS, { recursive: true });
  const imagem = await navegador.takeScreenshot();
  fs.writeFileSync(path.join(PASTA_PRINTS, `${nome}.png`), imagem, 'base64');
}

/**
 * Faz uma requisição à API, para preparar os dados de que um teste precisa
 * (por exemplo, um cliente com veículo antes de abrir a ordem de serviço).
 *
 * @param {string} metodo GET, POST, PUT ou DELETE.
 * @param {string} caminho Caminho depois de /api, como "/servicos".
 * @param {{ corpo?: object, token?: string }} [opcoes] Corpo JSON e token da sessão.
 * @returns {Promise<any>} Resposta da API em JSON.
 * @throws {Error} Quando a API responder com erro.
 */
async function chamarApi(metodo, caminho, opcoes = {}) {
  const resposta = await fetch(`${URL_API}${caminho}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(opcoes.token && { Authorization: `Bearer ${opcoes.token}` }),
    },
    body: opcoes.corpo && JSON.stringify(opcoes.corpo),
  });
  const dados = resposta.status === 204 ? null : await resposta.json();
  if (!resposta.ok) {
    throw new Error(`${metodo} ${caminho}: ${dados?.erro ?? resposta.status}`);
  }
  return dados;
}

/**
 * Entra na API como Administrador e devolve o token, para preparar dados.
 *
 * @returns {Promise<string>} Token JWT do Administrador.
 */
async function tokenDoAdmin() {
  const sessao = await chamarApi('POST', '/auth/login', { corpo: ADMIN });
  return sessao.token;
}

/**
 * Gera um sufixo diferente a cada execução, para os testes não esbarrarem
 * em nome, CPF ou placa já cadastrados numa execução anterior.
 *
 * @returns {string} Seis dígitos baseados no horário atual.
 */
function sufixoUnico() {
  return String(Date.now()).slice(-6);
}

/**
 * Gera um CPF válido e diferente a cada chamada (mesma conta do utils/validacoes.js do backend).
 *
 * @returns {string} CPF com 11 dígitos, sem pontuação.
 */
function gerarCpf() {
  const base = `${sufixoUnico()}${Math.floor(Math.random() * 900 + 100)}`;
  const digito = (digitos, peso) => {
    const soma = [...digitos].reduce((total, d, i) => total + Number(d) * (peso - i), 0);
    return ((soma * 10) % 11) % 10;
  };
  const primeiro = digito(base, 10);
  return `${base}${primeiro}${digito(`${base}${primeiro}`, 11)}`;
}

/**
 * Gera uma placa Mercosul diferente a cada chamada, como "TST4A21".
 *
 * @returns {string} Placa no formato AAA0A00.
 */
function gerarPlaca() {
  const letra = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
  const numeros = sufixoUnico();
  return `TST${numeros[0]}${letra}${numeros.slice(-2)}`;
}

/**
 * Cadastra um serviço pela API (RF003) e devolve o id.
 *
 * @param {string} token Token do Administrador.
 * @param {string} nome Nome do serviço.
 * @param {number} preco Preço em reais.
 * @returns {Promise<number>} Id do serviço cadastrado.
 */
async function criarServico(token, nome, preco) {
  const resposta = await chamarApi('POST', '/servicos', { token, corpo: { nome, descricao: 'Criado pelo teste', preco } });
  return resposta.id;
}

/**
 * Cadastra um cliente pela API (RF007), com acesso ao sistema e senha inicial "senha1234".
 *
 * @param {string} token Token do Administrador.
 * @returns {Promise<{ id: number, nome: string, email: string, senha: string }>} Cliente cadastrado.
 */
async function criarCliente(token) {
  const sufixo = sufixoUnico();
  const cliente = {
    nome: `Cliente Teste ${sufixo}`,
    cpf: gerarCpf(),
    telefone: '35999998888',
    email: `cliente${sufixo}${Math.floor(Math.random() * 1000)}@teste.com`,
    senha: 'senha1234',
  };
  const resposta = await chamarApi('POST', '/clientes', { token, corpo: cliente });
  return { id: resposta.id, nome: cliente.nome, email: cliente.email, senha: cliente.senha };
}

/**
 * Cadastra um veículo pela API (RF010) para o cliente informado.
 *
 * @param {string} token Token do Administrador.
 * @param {number} clienteId Id do dono do veículo.
 * @returns {Promise<{ id: number, placa: string }>} Veículo cadastrado.
 */
async function criarVeiculo(token, clienteId) {
  const placa = gerarPlaca();
  const veiculo = { clienteId, placa, marca: 'Fiat', modelo: 'Uno', ano: 2018, quilometragem: 50000 };
  const resposta = await chamarApi('POST', '/veiculos', { token, corpo: veiculo });
  return { id: resposta.id, placa };
}

/**
 * Abre uma ordem de serviço pela API (RF012) e devolve o id.
 *
 * @param {string} token Token do Administrador.
 * @param {{ clienteId: number, veiculoId: number }} veiculo Cliente e veículo da ordem.
 * @param {number[]} servicosIds Serviços da ordem.
 * @returns {Promise<number>} Id da ordem aberta.
 */
async function abrirOrdem(token, veiculo, servicosIds) {
  const corpo = { clienteId: veiculo.clienteId, veiculoId: veiculo.veiculoId, servicosIds };
  const resposta = await chamarApi('POST', '/ordens-servico', { token, corpo });
  return resposta.id;
}

/**
 * Muda o status de uma ordem pela API (RF014), mantendo os serviços e as observações.
 * Para chegar em "Concluída" a partir de "Aberta", chame com "EM_ANDAMENTO" e depois "CONCLUIDA".
 *
 * @param {string} token Token do Administrador.
 * @param {number} ordemId Id da ordem.
 * @param {string} status Novo status, como "EM_ANDAMENTO".
 * @returns {Promise<void>}
 */
async function mudarStatus(token, ordemId, status) {
  const ordem = await chamarApi('GET', `/ordens-servico/${ordemId}`, { token });
  const servicosIds = ordem.servicos.map((item) => item.servicoId);
  const corpo = { status, servicosIds, observacoes: ordem.observacoes ?? '' };
  await chamarApi('PUT', `/ordens-servico/${ordemId}`, { token, corpo });
}

/**
 * Troca a senha inicial do Cliente pela API (RF017), para ele poder usar a área do cliente.
 * Depois da troca, a senha do cliente passa a ser "minhaSenha9".
 *
 * @param {{ email: string, senha: string }} cliente Cliente criado com criarCliente.
 * @returns {Promise<void>}
 */
async function trocarSenhaInicial(cliente) {
  const sessao = await chamarApi('POST', '/auth/login', { corpo: { email: cliente.email, senha: cliente.senha } });
  const corpo = { novaSenha: 'minhaSenha9', confirmacao: 'minhaSenha9' };
  await chamarApi('PUT', '/auth/senha-inicial', { token: sessao.token, corpo });
  cliente.senha = 'minhaSenha9';
}

module.exports = {
  URL_SISTEMA,
  ADMIN,
  By,
  abrirNavegador,
  esperarElemento,
  lerTexto,
  preencher,
  esperarValor,
  clicar,
  botaoDaLinha,
  selecionar,
  marcarServico,
  lerJanela,
  esperarPagina,
  entrar,
  tirarPrint,
  chamarApi,
  tokenDoAdmin,
  sufixoUnico,
  gerarCpf,
  gerarPlaca,
  criarServico,
  criarCliente,
  criarVeiculo,
  abrirOrdem,
  mudarStatus,
  trocarSenhaInicial,
};
