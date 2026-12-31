# Redesenho do site do portfólio

**Data:** 2026-12-31 · **Situação:** aguardando aprovação de Anderson
**Protótipo:** [canvas](https://claude.ai/artifact/9ycPs27zVRqmkNwG6ZvHNE) (privado). Fontes, páginas geradas e capturas em `data/redesign-prototype/`, fora do Git. A referência de layout é a versão 18; onde ela e este documento discordam, vale o documento.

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

Em [documento próprio](2026-12-31-portfolio-redesign-requirements.md), com requisitos funcionais, não funcionais, prioridade e forma de verificar. Onde ele e este texto discordarem, vale ele.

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

Cada projeto é um raciocínio: uma pergunta leva a um achado, até a conclusão. A ordem é a mesma nos oito.

1. **Topo:** a pergunta como título, a resposta curta com o limite principal e a ficha (dados, ferramentas, código).
2. **Leitura:** Resumida ou Detalhada, com o tempo de cada uma. As duas têm os mesmos passos.
3. **Quatro ou cinco passos,** ligados por uma linha vermelha, como o caminho do grafo na home. Cada um traz a pergunta, o que foi feito, o achado em negrito e uma figura própria. "Detalhar este passo" abre só aquele: por que assim, como calculei, onde é frágil e, quando ajuda, o código.
4. **Conclusão,** em bloco escuro: o que se conclui, o que eu faria e o que os dados não dizem.
5. **O caminho do dado,** só na detalhada: cada tabela, quantas linhas e a razão da decisão.
6. **Links:** relatório técnico completo, projeto anterior e próximo.

Dois formatos de passo: texto e figura lado a lado, ou largura total quando há interação ou um gráfico que precisa de espaço. As figuras ficam em um painel cinza mais claro (`#E3E5E1`).

### Relatório técnico

As páginas atuais têm mais resultados do que a página nova mostra (receita, recompra, simulador, sensibilidades). Nada disso é apagado: o conteúdo atual, com todas as limitações, passa para `/projects/<slug>/report` e `/pt/projects/<slug>/report`, no visual novo e sem reescrita. A página nova é a leitura de poucos minutos; o relatório é para quem quer conferir. Os testes que garantem números e limitações passam a olhar para os dois.

### Interações

| Projeto | Interação | O que ensina |
|---|---|---|
| Atraso São Paulo–Rio | Valor e número de entregas em cada trimestre | O tamanho da base por trás de cada ponto |
| Pipeline do zero | Escolher uma falha; a checagem que percebeu fica vermelha | Quem percebe cada problema |
| Entregas por estado | Escolher um estado; simular 3 ou 7 dias a mais de prazo | A diferença entre atrasar e prometer pouco |
| Previsão de atraso | Quantos pedidos revisar, de 10% a 100% | O custo de achar mais atrasos |
| IA local ou nuvem | Uso e horas de manutenção por mês, com o empate marcado | A manutenção decide a conta |
| Reclamações | Nenhuma: seis assuntos com nome e valor | — |
| Previsão de inflação | Mês da previsão | O erro diminui ao longo do ano |
| Dívida das empresas | Escolher uma versão do teste na própria linha | O que cada verificação responde |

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
- Familjen Grotesk no texto e JetBrains Mono em nomes de tabela e código, servidas pelo próprio site. Tamanhos: 13, 14, 16, 18, 22 e 32 px, com 12 px só nas etiquetas do grafo.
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
