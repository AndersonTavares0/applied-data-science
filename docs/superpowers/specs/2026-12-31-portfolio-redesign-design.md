# Redesenho do site do portfólio

**Data:** 2026-12-31 · **Situação:** aguardando aprovação de Anderson
**Protótipo:** [canvas](https://claude.ai/artifact/9ycPs27zVRqmkNwG6ZvHNE) (privado). Fontes, páginas geradas e capturas em `data/redesign-prototype/`, fora do Git. A referência de layout é a versão 15; onde ela e este documento discordam, vale o documento.

## Por que

O site é um portfólio. Quem abre é uma pessoa que contrata, com pouco tempo, muitas vezes no celular. Ela precisa sair sabendo quem é Anderson, o que ele sabe construir, se dá para confiar e como falar com ele.

O site atual e as primeiras versões do protótipo mostram um catálogo de análises. O diferencial dele é outro: unir dados e operação. Ele monta o pipeline, testa, quebra de propósito e mede a recuperação.

**Deu certo se** alguém que não conhece o projeto consegue, sem ajuda: dizer quem é Anderson em 5 segundos; escolher um projeto em 15; contar a pergunta e a resposta de um projeto depois de 1 minuto; achar o e-mail em qualquer página.

## O que Anderson decidiu

- Paleta "concreto": cinza, preto e um vermelho. O vermelho marca só o caminho ou o achado em destaque.
- O grafo real do dbt fica no topo da home.
- Nada genérico, nada exagerado em tamanho, nenhuma frase de efeito, sem repetição.
- Tudo bem explicado, com interações quando ajudam a entender.
- Sem mensagem de procura de vaga e sem o texto "Engenharia de dados e ML".
- Nome discreto, como assinatura.

## Fora do escopo

Estudo novo, Pix, deploy em nuvem, currículo em PDF, blog. O arquivo Quarto em `site/` não muda. Os números publicados não mudam.

**Seria um fracasso** se: um número no texto não tivesse origem em arquivo versionado; o texto prometesse o que não foi medido; uma limitação sumisse para o resultado parecer melhor; ou a versão em inglês ficasse atrás da portuguesa.

## Caminhos considerados para a home

| | Ideia | Contra |
|---|---|---|
| A | Casos primeiro, grafo no fim | Esconde o que dá identidade ao site |
| B | Grafo e uma ficha grande que troca com o mouse | O teste mostrou a ficha fora da tela, trocando sozinha, e sem equivalente no celular |
| **C** | Grafo como índice, com pergunta e resposta em cada linha | Home um pouco mais longa |

**Escolhido: C.** Anderson pediu a recomendação e ela é esta.

## Requisitos

| | Requisito | Como verificar |
|---|---|---|
| R1 | Nome e uma apresentação de até duas linhas aparecem sem rolar em 1360×800 e 390×844 | Teste automático |
| R2 | Dois casos principais vêm antes e se distinguem dos outros seis | Inspeção |
| R3 | Pergunta e resposta de cada projeto legíveis sem mouse nem clique | Teste em 390 px |
| R4 | Passar o mouse ou focar um projeto só acende o caminho no grafo; nada mais muda de lugar | Teste automático |
| R5 | Clicar, tocar ou dar Enter na linha abre o projeto | Teste automático |
| R6 | Etiquetas do grafo não se sobrepõem nem invadem a lista, nos 8 projetos, em 1024, 1360 e 1600 px | Teste automático de colisão |
| R7 | Interação, frase de resultado e gráfico cabem juntos em 1360×800 | Teste automático |
| R8 | Toda interação funciona por teclado e toque, com o resultado anunciado e uma tabela com os dados | axe e teste de teclado |
| R9 | Todo número em texto vem de JSON versionado ou tem teste de cópia | `pytest` |
| R10 | Cada termo técnico é explicado na primeira vez em que aparece na página | Revisão |
| R11 | E-mail escrito por extenso no topo do Sobre e no rodapé de toda página | Inspeção |
| R12 | Português e inglês com o mesmo conteúdo, tema claro e escuro | Testes atuais |
| R13 | Todos os endereços atuais continuam abrindo ou redirecionam | Teste de rotas |
| R14 | O menu marca a página atual com e sem barra no fim (`/pt` e `/pt/`) | Teste automático |
| R15 | Texto corrido com no máximo 75 caracteres por linha | Inspeção e `impeccable detect` |

## Home

1. **Topo:** nome, Projetos, Sobre, GitHub, idioma, tema.
2. **Apresentação:** um título literal (proposta: "8 projetos de dados, da tabela bruta ao resultado") e duas linhas: estudante de ciência de dados, com base em infraestrutura, cloud e DevOps; código e testes abertos.
3. **Grafo e lista,** lado a lado no computador; no celular, grafo parado e lista abaixo, em uma coluna.
   - **Casos principais:** Atraso São Paulo–Rio, que abre selecionado, e Pipeline do zero.
   - **Outros projetos:** Entregas por estado, Previsão de atraso, IA local ou nuvem, Reclamações de clientes, Previsão de inflação, Dívida das empresas.
   - Cada linha traz a pergunta e a resposta em uma frase.
   - O Pipeline do zero acende o grafo inteiro, porque o CI refaz todos os modelos a cada mudança. Não se cria tabela que não existe no dbt. Os modelos do Pix aparecem no grafo, já que existem, mas não levam a nenhum projeto.
   - No grafo, só as tabelas mais próximas do projeto recebem etiqueta quando não há espaço para todas.
4. **Como isso continua funcionando:** checagem a cada mudança, cargas semanais do Banco Central e da CVM, testes, alertas, guia de falhas e Terraform. Os números vêm de `evidence.json`. Dois limites escritos ali: o Terraform nunca foi aplicado em uma conta da AWS, e os alertas são uma demonstração, não monitoramento contínuo.
5. **Rodapé:** e-mail por extenso, LinkedIn, GitHub.

## Página de projeto

Ordem fixa; o que muda entre projetos é o gráfico, a interação e a evidência.

1. Achado como título, um parágrafo com o principal e a ficha (dados, ferramentas, código).
2. **O problema:** contexto e por que importa.
3. **A interação:** pergunta, controle, frase de resultado, gráfico e legenda.
4. **Como o dado foi preparado:** cada tabela, quantas linhas e a razão da decisão.
5. **Uma evidência técnica** com código ou registro real do repositório.
6. **Segunda evidência,** só quando acrescenta algo novo.
7. **O que eu faria.**
8. **Limites.**
9. Links: relatório técnico completo, projeto anterior e próximo.

Os textos longos do protótipo são mantidos. Sai a lista de termos no fim (a definição vai para o ponto de uso) e sai "Como ler o gráfico" como seção (vira legenda junto do gráfico).

### Relatório técnico

As páginas atuais têm mais resultados do que a página nova mostra (receita, recompra, simulador, sensibilidades). Nada disso é apagado: o conteúdo atual, com todas as limitações, passa para `/projects/<slug>/report` e `/pt/projects/<slug>/report`, no visual novo e sem reescrita. A página nova é a leitura de poucos minutos; o relatório é para quem quer conferir. Os testes que garantem números e limitações passam a olhar para os dois.

### Interações

| Projeto | Interação | O que ensina |
|---|---|---|
| Atraso São Paulo–Rio | Média do período ou trimestre a trimestre, começando na média | Como a média esconde o episódio |
| Pipeline do zero | Escolher uma falha; as etapas depois da detecção aparecem apagadas. "Dado velho" ganha linha própria | Quem percebe cada problema |
| Entregas por estado | Escolher um estado; simular 3 ou 7 dias a mais de prazo | A diferença entre atrasar e prometer pouco |
| Previsão de atraso | Quantos pedidos revisar, de 10% a 100%, com 10% marcado | O custo de achar mais atrasos |
| IA local ou nuvem | Horas de manutenção por mês (0, 1, 4 ou 8), com o ponto de empate marcado | A manutenção decide a conta |
| Reclamações | Destacar "prazo" ou "item errado"; as outras linhas com nome no gráfico | O assunto muda com o atraso |
| Previsão de inflação | Mês da previsão, com janeiro sempre visível como referência | O erro diminui ao longo do ano |
| Dívida das empresas | Nenhuma: gráfico com nome e valor em cada versão do teste | — |

## Texto

Primeira pessoa, português natural. Número sempre com o total ("395 dos 1.421 atrasos"). Termina no fato, sem moral da história.

**Correções obrigatórias** encontradas na revisão:

- IA: "acertou os 30" vira "30 respostas no formato pedido; o conteúdo não foi avaliado".
- IA: não dizer que todos os critérios foram escritos antes do resultado (decisão 0018).
- Reclamações: não afirmar que o contraste se mantém com outra semente; só o teste com quatro tópicos existe.
- Entregas: 6,77% são das 96.476 entregas, não dos pedidos.
- Entregas: "o Nordeste é onde mais atrasa" não vale para RN, PB e PE.
- Inflação: são sete testes distintos, não oito.
- Dívida: "empresas que saíram da bolsa" não está nos dados.
- Atraso SP–Rio: comparar o mesmo vendedor reduz outras explicações, não as elimina.
- Pipeline: quem barra mudanças é o `ci.yml`; o estudo roda manualmente.
- Previsão: mostrar também o resultado nas janelas de validação (16% a 23%).
- Sobre: as instruções de execução citam Docker, uv e o download de cerca de 126 MB.

## Visual

- **Tema claro:** fundo `#D3D5D1`, texto `#151715`, secundário `#444944`, gráfico neutro `#6B716C`, linhas `#B3B7B2`, realce `#C6C9C4`, vermelho `#A81707`.
- **Tema escuro:** `#151715`, `#E8EAE6`, `#AEB3AD`, `#7C827C`, `#343834`, `#242724`, vermelho `#FF6650`.
- Familjen Grotesk no texto e JetBrains Mono em nomes de tabela e código, servidas pelo próprio site. Tamanhos: 13, 16, 18, 22 e 32 px.
- Alvos de toque com 44 px. Contraste AA em tudo, inclusive nas etiquetas.
- **Movimento:** o grafo se desenha uma vez ao abrir. Depois, só o caminho do projeto ativo se move, com botão de pausa. Com movimento reduzido, tudo parado.

## Endereços

- `/projects/<slug>` e `/pt/projects/<slug>` continuam com os mesmos slugs.
- `/collections/*` e `/archive` redirecionam para a home; `/method` redireciona para `/about`, que recebe as instruções de execução e a política de evidência.
- O GitHub Pages não redireciona no servidor. Cada endereço antigo vira uma página estática que leva ao novo, com canonical para o destino e fora do sitemap. `verify_dist.mjs` e os testes de SEO mudam junto.
- Título e descrição para busca e redes sociais seguem o texto da home, sem "Engenharia de dados e ML". Proposta: "Anderson Tavares: 8 projetos de dados, da tabela bruta ao resultado". O README recebe a mesma apresentação.
- A decisão 0020 (dois casos e um arquivo) é substituída por uma nova, que registra a mudança.

## Dados e peças prontas

- `web/src/data/lineage.json` e verificação no CI: pronto e revisado, PR #116.
- `web/src/data/evidence.json`: pronto e revisado, PR #116.
- Alertas do projeto 07: prontos. Um teste no CI faz cada um disparar e não disparar.
- Contagem de linhas por tabela: hoje medida no banco local. Precisa de exportação versionada antes de ir ao site; sem ela, as etiquetas mostram só o nome.

## Entrega

1. **PR 1, peças (#116, aberto):** linhagem, evidências e alertas. A contagem de linhas entra depois, se couber.
2. **PR 2, site:** páginas novas em português e inglês, testes e a nova decisão. O código das páginas antigas sai no mesmo PR.

Cada PR passa pelo CI. O PR 2 publica o site; Anderson vê uma prévia e aprova antes do merge.

## Fica a critério de quem constrói

Divisão dos componentes, biblioteca ou SVG próprio para cada gráfico, posicionamento das etiquetas, tradução para o inglês e tamanho exato dos espaçamentos.
