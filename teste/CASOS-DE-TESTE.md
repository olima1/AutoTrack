# Casos de teste de validação (caixa preta) – AutoTrack

Casos escritos a partir dos fluxos do Documento de Requisitos (pasta `Requisitos`): um caso para o fluxo principal e um para cada fluxo alternativo.
Os casos marcados como **Selenium** são executados pelos scripts da pasta `teste/selenium`, que também salvam o print da saída obtida na pasta `teste/prints`.

## Como executar

1. Banco criado com `schema.sql` e `dados-iniciais.sql` (README, seção "Como executar").
2. API rodando (`cd backend && npm run dev`, porta 3001) e frontend rodando (`cd frontend && npm run dev`, porta 5173).
3. Google Chrome instalado. O Selenium Manager baixa o ChromeDriver da mesma versão automaticamente.
4. Na pasta `teste`: `npm install` (só na primeira vez) e `npm test`.

Os scripts preparam pela API os dados de que cada caso precisa (serviço, cliente, veículo, ordem), com nome, CPF e placa diferentes a cada execução. Por isso podem rodar várias vezes sem limpar o banco.

## Resumo

| RF | Casos | Execução |
|---|---|---|
| RF001 Realizar login | CT-RF001-01 a 04 | Selenium |
| RF003 Cadastrar serviço | CT-RF003-01 a 03 | Selenium |
| RF004 Consultar serviço | CT-RF004-01 a 02 | Selenium |
| RF005 Alterar serviço | CT-RF005-01 a 03 | Selenium |
| RF006 Excluir serviço | CT-RF006-01 a 03 | Selenium |
| RF012 Abrir ordem de serviço | CT-RF012-01 a 04 | Selenium |
| RF013 Consultar ordem de serviço | CT-RF013-01 a 02 | Selenium |
| RF014 Alterar ordem de serviço | CT-RF014-01 a 04 | Selenium |
| RF015 Excluir ordem de serviço | CT-RF015-01 a 03 | Selenium |
| RF002, RF017, RF007, RF008, RF009, RF018, RF010, RF011, RF016 | fluxo principal | Manual |

---

## RF001 – Realizar login

### CT-RF001-01 – Login do Administrador (fluxo principal)
| | |
|---|---|
| **Pré-condição** | Administrador cadastrado pelo `dados-iniciais.sql`. |
| **Passos** | 1. Abrir I_Login. 2. Informar e-mail e senha. 3. Clicar em "Entrar". |
| **Entradas** | E-mail `admin@autotrack.com`, senha `AutoTrackAdmin`. |
| **Saída esperada** | Redireciona para o painel do Administrador (`/ordens-servico`). |
| **Saída obtida** | ![](prints/CT-RF001-01.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF001-02 – Campos vazios (fluxo alternativo 1)
| | |
|---|---|
| **Pré-condição** | Estar em I_Login. |
| **Passos** | 1. Deixar e-mail e senha vazios. 2. Clicar em "Entrar". |
| **Entradas** | E-mail vazio, senha vazia. |
| **Saída esperada** | IE_LoginCamposVazios: "Informe e-mail e senha."; continua em I_Login. |
| **Saída obtida** | ![](prints/CT-RF001-02.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF001-03 – Credenciais inválidas (fluxo alternativo 2)
| | |
|---|---|
| **Pré-condição** | Estar em I_Login. |
| **Passos** | 1. Informar o e-mail do Administrador com uma senha errada. 2. Clicar em "Entrar". |
| **Entradas** | E-mail `admin@autotrack.com`, senha `senhaErrada1`. |
| **Saída esperada** | IE_LoginCredenciaisInvalidas: "E-mail ou senha incorretos."; continua em I_Login. |
| **Saída obtida** | ![](prints/CT-RF001-03.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF001-04 – Primeiro acesso do Cliente (fluxo alternativo 3)
| | |
|---|---|
| **Pré-condição** | Cliente cadastrado com senha inicial e que ainda não a trocou (o script cadastra pela API). |
| **Passos** | 1. Informar o e-mail e a senha inicial do Cliente. 2. Clicar em "Entrar". |
| **Entradas** | E-mail `cliente<sufixo>@teste.com`, senha `senha1234`. |
| **Saída esperada** | Redireciona para I_PrimeiroAcesso (`/primeiro-acesso`). |
| **Saída obtida** | ![](prints/CT-RF001-04.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

---

## RF003 – Cadastrar serviço

### CT-RF003-01 – Cadastro válido (fluxo principal)
| | |
|---|---|
| **Pré-condição** | Administrador logado. |
| **Passos** | 1. Menu "Serviços". 2. Clicar em "Novo serviço". 3. Preencher nome, descrição e preço. 4. Clicar em "Salvar". |
| **Entradas** | Nome `Alinhamento <sufixo>`, descrição `Alinhamento das rodas dianteiras`, preço `120.00`. |
| **Saída esperada** | IS_ServicoCadastrado: "Serviço cadastrado com sucesso!"; o serviço aparece em I_ListagemServicos com preço R$ 120,00. |
| **Saída obtida** | ![](prints/CT-RF003-01.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF003-02 – Campo obrigatório vazio (fluxo alternativo 1)
| | |
|---|---|
| **Pré-condição** | Administrador logado, em I_FormularioServico. |
| **Passos** | 1. Deixar nome e preço vazios. 2. Clicar em "Salvar". |
| **Entradas** | Todos os campos vazios. |
| **Saída esperada** | Campos nome e preço destacados e IE_CamposObrigatorios: "Preencha todos os campos obrigatórios."; continua no formulário. |
| **Saída obtida** | ![](prints/CT-RF003-02.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF003-03 – Nome duplicado (fluxo alternativo 2)
| | |
|---|---|
| **Pré-condição** | Serviço `Balanceamento <sufixo>` já cadastrado (o script cadastra pela API). |
| **Passos** | 1. Clicar em "Novo serviço". 2. Informar o mesmo nome **em letras maiúsculas** e um preço. 3. Clicar em "Salvar". |
| **Entradas** | Nome `BALANCEAMENTO <sufixo>`, preço `80.00`. |
| **Saída esperada** | IE_ServicoDuplicado: "Já existe um serviço com este nome." (regra 1: não diferencia maiúsculas de minúsculas). |
| **Saída obtida** | ![](prints/CT-RF003-03.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

---

## RF004 – Consultar serviço

> Na tela, a busca é feita enquanto se digita no campo "Buscar serviço pelo nome", sem botão "Pesquisar".

### CT-RF004-01 – Pesquisa por parte do nome (fluxo principal)
| | |
|---|---|
| **Pré-condição** | Serviço `Troca de pastilhas <sufixo>` cadastrado (pelo script). |
| **Passos** | 1. Menu "Serviços". 2. Digitar parte do nome, em minúsculas, no campo de busca. |
| **Entradas** | Busca `pastilhas <sufixo>`. |
| **Saída esperada** | A listagem mostra só o serviço `Troca de pastilhas <sufixo>`, com nome, descrição e preço. |
| **Saída obtida** | ![](prints/CT-RF004-01.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF004-02 – Nenhum serviço encontrado (fluxo alternativo 1)
| | |
|---|---|
| **Pré-condição** | Administrador logado, em I_ListagemServicos. |
| **Passos** | 1. Digitar no campo de busca um nome que não existe. |
| **Entradas** | Busca `xyz-inexistente`. |
| **Saída esperada** | Mensagem "Nenhum serviço encontrado.". |
| **Saída obtida** | ![](prints/CT-RF004-02.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

---

## RF005 – Alterar serviço

### CT-RF005-01 – Alteração válida (fluxo principal)
| | |
|---|---|
| **Pré-condição** | Serviço `Revisão <sufixo>` com preço R$ 300,00 (pelo script). |
| **Passos** | 1. Clicar em "Editar" na linha do serviço. 2. Trocar o preço. 3. Clicar em "Salvar". |
| **Entradas** | Preço `350.00`. |
| **Saída esperada** | IS_ServicoAlterado: "Serviço alterado com sucesso!"; a listagem mostra R$ 350,00. |
| **Saída obtida** | ![](prints/CT-RF005-01.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF005-02 – Campo obrigatório vazio (fluxo alternativo 1)
| | |
|---|---|
| **Pré-condição** | Formulário de edição do serviço `Revisão <sufixo>` aberto. |
| **Passos** | 1. Apagar o nome. 2. Clicar em "Salvar". |
| **Entradas** | Nome vazio. |
| **Saída esperada** | Campo nome destacado e "Preencha todos os campos obrigatórios.". |
| **Saída obtida** | ![](prints/CT-RF005-02.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF005-03 – Nome de outro serviço (fluxo alternativo 2)
| | |
|---|---|
| **Pré-condição** | Serviços `Revisão <sufixo>` e `Lavagem <sufixo>` cadastrados (pelo script). |
| **Passos** | 1. Editar `Revisão <sufixo>`. 2. Trocar o nome para o do outro serviço. 3. Clicar em "Salvar". |
| **Entradas** | Nome `Lavagem <sufixo>`. |
| **Saída esperada** | IE_ServicoDuplicado: "Já existe um serviço com este nome.". |
| **Saída obtida** | ![](prints/CT-RF005-03.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

---

## RF006 – Excluir serviço

### CT-RF006-01 – Exclusão confirmada (fluxo principal)
| | |
|---|---|
| **Pré-condição** | Serviço `Polimento <sufixo>` sem uso em ordens (pelo script). |
| **Passos** | 1. Pesquisar o serviço. 2. Clicar em "Excluir". 3. Clicar em "Confirmar exclusão". |
| **Entradas** | — |
| **Saída esperada** | I_ConfirmacaoExclusaoServico com o nome do serviço; depois IS_ServicoExcluido: "Serviço excluído com sucesso!"; o serviço some da listagem. |
| **Saída obtida** | ![](prints/CT-RF006-01.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF006-02 – Exclusão cancelada (fluxo alternativo 1)
| | |
|---|---|
| **Pré-condição** | Serviço `Polimento <sufixo>` cadastrado (pelo script). |
| **Passos** | 1. Clicar em "Excluir". 2. Clicar em "Cancelar". |
| **Entradas** | — |
| **Saída esperada** | A janela fecha e o serviço continua na listagem. |
| **Saída obtida** | ![](prints/CT-RF006-02.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF006-03 – Serviço usado em ordem de serviço (fluxo alternativo 2)
| | |
|---|---|
| **Pré-condição** | Serviço `Embreagem <sufixo>` usado numa ordem de serviço (o script cadastra cliente, veículo, serviço e abre a ordem pela API). |
| **Passos** | 1. Clicar em "Excluir" no serviço. 2. Clicar em "Confirmar exclusão". |
| **Entradas** | — |
| **Saída esperada** | IE_ServicoEmUso: "Serviço vinculado a ordens de serviço não pode ser excluído."; o serviço continua na listagem. |
| **Saída obtida** | ![](prints/CT-RF006-03.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

---

## RF012 – Abrir ordem de serviço

### CT-RF012-01 – Abertura válida (fluxo principal)
| | |
|---|---|
| **Pré-condição** | Cliente com um veículo e dois serviços cadastrados: R$ 150,00 e R$ 80,50 (pelo script). |
| **Passos** | 1. Menu "Ordens de serviço". 2. Clicar em "Nova ordem de serviço". 3. Selecionar o cliente e o veículo. 4. Marcar os dois serviços. 5. Informar observações. 6. Clicar em "Abrir ordem de serviço". |
| **Entradas** | Observações `Cliente relatou barulho na suspensão`. |
| **Saída esperada** | Valor total R$ 230,50 antes de salvar; IS_OrdemServicoAberta: "Ordem de serviço aberta com sucesso!"; a ordem aparece na listagem com status "Aberta". No banco, `OrdemServico` com status ABERTA e duas linhas em `ServicoDaOrdem` com os preços copiados. |
| **Saída obtida** | ![](prints/CT-RF012-01.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF012-02 – Cliente sem veículo (fluxo alternativo 1)
| | |
|---|---|
| **Pré-condição** | Cliente sem veículo (pelo script). |
| **Passos** | 1. Em "Nova ordem de serviço", selecionar o cliente. 2. Clicar em "Cadastrar veículo". |
| **Entradas** | — |
| **Saída esperada** | Mensagem "Cliente sem veículo cadastrado." com o botão "Cadastrar veículo", que abre I_FormularioVeiculo (`/veiculos/novo`) com o cliente já escolhido. |
| **Saída obtida** | ![](prints/CT-RF012-02.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF012-03 – Nenhum serviço selecionado (fluxo alternativo 2)
| | |
|---|---|
| **Pré-condição** | Cliente com veículo (pelo script). |
| **Passos** | 1. Selecionar cliente e veículo. 2. Não marcar serviço. 3. Clicar em "Abrir ordem de serviço". |
| **Entradas** | Nenhum serviço. |
| **Saída esperada** | IE_OrdemServicoSemServico: "Selecione ao menos um serviço."; continua no formulário. |
| **Saída obtida** | ![](prints/CT-RF012-03.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF012-04 – Veículo com ordem em andamento (fluxo alternativo 3)
| | |
|---|---|
| **Pré-condição** | Veículo que já tem uma ordem não concluída (o script abre a primeira pela API). |
| **Passos** | 1. Selecionar o cliente e esse veículo. 2. Marcar um serviço. 3. Clicar em "Abrir ordem de serviço". |
| **Entradas** | — |
| **Saída esperada** | IE_VeiculoComOrdemAberta: "Este veículo já possui uma ordem de serviço em andamento.". |
| **Saída obtida** | ![](prints/CT-RF012-04.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

---

## RF013 – Consultar ordem de serviço

> Na tela, o botão do filtro se chama "Filtrar".

### CT-RF013-01 – Filtro por placa (fluxo principal)
| | |
|---|---|
| **Pré-condição** | Ordem aberta para o veículo de placa `TST…` gerada pelo script. |
| **Passos** | 1. Menu "Ordens de serviço". 2. Digitar a placa. 3. Clicar em "Filtrar". |
| **Entradas** | Placa do veículo do script. |
| **Saída esperada** | Só a ordem desse veículo aparece, com número, data de abertura, cliente, placa, status "Aberta" e valor total. |
| **Saída obtida** | ![](prints/CT-RF013-01.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF013-02 – Nenhuma ordem encontrada (fluxo alternativo 1)
| | |
|---|---|
| **Pré-condição** | Administrador logado, em I_ListagemOrdensServico. |
| **Passos** | 1. Digitar uma placa que não existe. 2. Clicar em "Filtrar". |
| **Entradas** | Placa `ZZZ9Z99`. |
| **Saída esperada** | Mensagem "Nenhuma ordem de serviço encontrada.". |
| **Saída obtida** | ![](prints/CT-RF013-02.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

---

## RF014 – Alterar ordem de serviço

### CT-RF014-01 – Mudança de status e inclusão de serviço (fluxo principal)
| | |
|---|---|
| **Pré-condição** | Ordem com status "Aberta" e um serviço; outro serviço disponível no catálogo (pelo script). |
| **Passos** | 1. Clicar em "Editar" na ordem. 2. Mudar o status para "Em andamento". 3. Marcar o segundo serviço. 4. Clicar em "Salvar". |
| **Entradas** | Status `Em andamento`. |
| **Saída esperada** | IS_OrdemServicoAlterada: "Ordem de serviço alterada com sucesso!"; na listagem, status "Em andamento" e valor total somando os dois serviços. |
| **Saída obtida** | ![](prints/CT-RF014-01.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF014-02 – Ordem concluída (fluxo alternativo 1)
| | |
|---|---|
| **Pré-condição** | Ordem com status "Concluída" (o script abre e avança o status pela API). |
| **Passos** | 1. Localizar a ordem na listagem. |
| **Entradas** | — |
| **Saída esperada** | O botão "Editar" da ordem concluída está desabilitado: a interface não permite alterá-la (regra 3). A API também recusa com "Ordem de serviço concluída não pode ser alterada.". |
| **Saída obtida** | ![](prints/CT-RF014-02.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF014-03 – Nenhum serviço selecionado (fluxo alternativo 2)
| | |
|---|---|
| **Pré-condição** | Ordem "Aberta" com um serviço (pelo script). |
| **Passos** | 1. Clicar em "Editar". 2. Desmarcar o serviço. 3. Clicar em "Salvar". |
| **Entradas** | Nenhum serviço. |
| **Saída esperada** | IE_OrdemServicoSemServico: "Selecione ao menos um serviço.". |
| **Saída obtida** | ![](prints/CT-RF014-03.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF014-04 – Mudança de status não permitida (fluxo alternativo 3)
| | |
|---|---|
| **Pré-condição** | Ordem "Aberta" (pelo script). |
| **Passos** | 1. Clicar em "Editar". 2. Abrir a lista de status. |
| **Entradas** | — |
| **Saída esperada** | A lista só oferece "Aberta" e "Em andamento"; "Concluída" e "Aguardando peças" não aparecem (regra 1). A API também recusa com "Mudança de status não permitida.". |
| **Saída obtida** | ![](prints/CT-RF014-04.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

---

## RF015 – Excluir ordem de serviço

### CT-RF015-01 – Exclusão confirmada (fluxo principal)
| | |
|---|---|
| **Pré-condição** | Ordem com status "Aberta" (pelo script). |
| **Passos** | 1. Clicar em "Excluir" na ordem. 2. Clicar em "Confirmar exclusão". |
| **Entradas** | — |
| **Saída esperada** | I_ConfirmacaoExclusaoOrdemServico com número, cliente e placa; depois IS_OrdemServicoExcluida: "Ordem de serviço excluída com sucesso!"; a ordem some da listagem. |
| **Saída obtida** | ![](prints/CT-RF015-01.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF015-02 – Exclusão cancelada (fluxo alternativo 1)
| | |
|---|---|
| **Pré-condição** | Ordem com status "Aberta" (pelo script). |
| **Passos** | 1. Clicar em "Excluir". 2. Clicar em "Cancelar". |
| **Entradas** | — |
| **Saída esperada** | A janela fecha e a ordem continua na listagem. |
| **Saída obtida** | ![](prints/CT-RF015-02.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

### CT-RF015-03 – Ordem já iniciada (fluxo alternativo 2)
| | |
|---|---|
| **Pré-condição** | Ordem com status "Em andamento" (pelo script). |
| **Passos** | 1. Localizar a ordem na listagem. |
| **Entradas** | — |
| **Saída esperada** | O botão "Excluir" da ordem está desabilitado (regra 1). A API também recusa com "Somente ordens de serviço com status Aberta podem ser excluídas.". |
| **Saída obtida** | ![](prints/CT-RF015-03.png) |
| **Resultado** | Passou (Selenium, 30/11/2026) |

---

## Fluxos principais dos demais requisitos (execução manual)

| ID | RF | Passos | Entradas | Saída esperada | Resultado |
|---|---|---|---|---|---|
| CT-RF002-01 | Realizar logout | Logado, clicar em "Sair". | — | Volta para I_Login; abrir `/ordens-servico` leva de volta ao login. | |
| CT-RF017-01 | Alterar senha inicial | Cliente no primeiro acesso informa nova senha e confirmação; "Salvar". | `minhaSenha9` nos dois campos | "Senha alterada com sucesso!" e I_DashboardCliente. | |
| CT-RF007-01 | Cadastrar cliente | "Clientes" → "Novo cliente"; preencher e "Salvar". | Nome, CPF válido, telefone, e-mail, senha inicial | "Cliente cadastrado com sucesso!"; aparece na listagem. | |
| CT-RF008-01 | Consultar cliente | "Clientes"; buscar parte do nome; "Pesquisar". | Parte do nome | Só os clientes cujo nome contém o texto. | |
| CT-RF009-01 | Alterar cliente | "Editar" num cliente; trocar o telefone; "Salvar". | Telefone novo | "Cliente alterado com sucesso!"; telefone novo na listagem. | |
| CT-RF018-01 | Excluir cliente | "Excluir" num cliente sem veículos; "Confirmar exclusão". | — | "Cliente excluído com sucesso!"; some da listagem. | |
| CT-RF010-01 | Cadastrar veículo | "Veículos" → "Novo veículo"; preencher e "Salvar". | Cliente, placa `ABC1D23`, marca, modelo, ano, km | "Veículo cadastrado com sucesso!"; aparece na listagem. | |
| CT-RF011-01 | Consultar veículo | "Veículos"; buscar pela placa; "Pesquisar". | Placa | Só o veículo dessa placa, com o dono. | |
| CT-RF016-01 | Acompanhar status | Cliente entra; abre a ordem em andamento. | — | Painel com veículos e ordens; a linha do tempo mostra o status atual. | |
