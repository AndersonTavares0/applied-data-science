# Requisitos do novo site do portfólio

**Data:** 2026-12-31 · **Situação:** aprovado por Anderson e construído · **Desenho:** [documento de design](2026-12-31-portfolio-redesign-design.md)

Este documento diz *o que* o site precisa fazer e *como saber* se fez. O documento de design diz *como*. Se os dois discordarem, vale este.

## Quem usa e o que precisa fazer

| Pessoa | Situação | Precisa |
|---|---|---|
| **Recrutador** | Muitos perfis, poucos minutos, às vezes no celular | Saber quem é Anderson, o que ele faz e como falar com ele |
| **Gestor de dados** | Vai entrevistar | Ver como ele pensa: pergunta, escolha, prova e limite |
| **Pessoa técnica** | Vai conferir | Chegar ao código, ao teste e ao dado de cada número |
| **Curioso sem base técnica** | Chegou por um link | Entender um projeto sem procurar termo fora da página |

**Tarefas que definem o sucesso** (teste com pessoas que não conhecem o projeto):

| | Tarefa | Meta |
|---|---|---|
| T1 | Dizer quem é Anderson e o que ele faz | 5 s |
| T2 | Escolher um projeto que interessa | 15 s |
| T3 | Contar com as próprias palavras a pergunta, o raciocínio e a conclusão de um projeto | 3 min, versão resumida |
| T4 | Dizer uma coisa que os dados **não** provam | 3 min, versão resumida |
| T5 | Achar o código que gerou um número | 30 s |
| T6 | Achar o e-mail, a partir de qualquer página | 10 s |

As metas são nossas, não vêm de um padrão externo. Para valer, o teste precisa de ao menos cinco pessoas, sendo duas sem base técnica; cada tarefa passa com quatro de cinco. Até lá, só há simulação feita por IA, que não substitui gente.

## Requisitos funcionais

Prioridade: **D** deve ter · **B** bom ter · **P** pode ficar para depois.

### Início
| | O site deve | Pri. | Como verificar |
|---|---|---|---|
| RF01 | Mostrar nome e apresentação de até duas linhas sem rolar | D | Teste em 1360×800 e 390×844 |
| RF02 | Mostrar, para cada um dos 8 projetos, a pergunta e a resposta em uma frase, sem mouse nem clique | D | Teste em 390 px |
| RF03 | Separar dois casos principais dos outros seis | D | Inspeção |
| RF04 | Acender no grafo o caminho real do dado do projeto apontado, sem mover nada na página | D | Teste automático |
| RF05 | Abrir o projeto com clique, toque ou Enter | D | Teste automático |
| RF06 | Pausar a animação do grafo | D | Teste automático |
| RF07 | Mostrar como o repositório é mantido (CI, cargas, alertas, Terraform), com link para cada prova | D | Inspeção |

### Página de projeto
| | O site deve | Pri. | Como verificar |
|---|---|---|---|
| RF10 | Abrir com a pergunta e a resposta curta | D | Inspeção |
| RF11 | Contar o projeto como um raciocínio: cada passo tem uma pergunta, o que foi feito, uma figura e **o que se descobriu**, em negrito. A frase em negrito é um achado, não um aviso do próximo passo | D | Revisão: ler só perguntas e negritos precisa contar o projeto |
| RF12 | Oferecer duas leituras, **resumida** e **detalhada**, com o mesmo raciocínio e o tempo de cada uma, calculado das palavras do texto (200 por minuto). A resumida se sustenta sozinha e fica em até 3 min | D | Contagem automática e T3 |
| RF13 | Na detalhada, explicar em cada passo por que foi feito assim, como foi calculado e onde pode estar errado | D | Revisão |
| RF14 | Permitir detalhar um passo só, sem trocar a página inteira | B | Teste automático |
| RF15 | Terminar com conclusão, o que Anderson faria e o que os dados não dizem, nas duas leituras | D | Teste de cópia |
| RF16 | Dar a cada passo uma figura própria, com título, unidade e link para os dados e o cálculo que a geraram | D | Teste de links e T5 |
| RF17 | Ter interação onde mudar um valor ensina algo que a figura parada não mostra | D | Revisão, uma justificativa por interação |
| RF18 | Mostrar o valor de cada ponto por mouse, teclado e toque, e oferecer os dados em tabela | D | Teste automático |
| RF19 | Marcar na própria figura todo exemplo inventado ou simulação | D | Revisão |
| RF20 | Ligar a página ao código, à decisão, aos dados e ao relatório técnico completo | D | Teste de links |
| RF21 | Levar ao projeto anterior, ao próximo e à lista | D | Teste automático |
| RF23 | Dizer na resposta curta do topo até onde o resultado vale | D | Revisão e T4 |
| RF22 | Guardar a leitura escolhida no endereço (`?view=detailed`), para o link abrir igual | D | Teste automático |

### Site
| | O site deve | Pri. | Como verificar |
|---|---|---|---|
| RF30 | Existir em português e inglês, com o mesmo conteúdo, e trocar de idioma sem sair da página | D | Testes atuais |
| RF31 | Ter tema claro e escuro | D | Testes atuais |
| RF32 | Mostrar e-mail por extenso, LinkedIn e GitHub em todas as páginas | D | Teste automático |
| RF33 | Marcar no menu a página atual, com e sem barra no fim | D | Teste automático |
| RF34 | Manter ou redirecionar todos os endereços atuais | D | Teste de rotas |
| RF35 | Ensinar a rodar o projeto, com pré-requisitos e tamanho do download | D | Inspeção |

## Requisitos não funcionais

| | Qualidade | Requisito | Pri. | Como verificar |
|---|---|---|---|---|
| RNF01 | Legibilidade | Texto corrido com 16 px ou mais, até 75 caracteres por linha, entrelinha de 1,5 | D | Medição automática |
| RNF02 | Escaneabilidade | Títulos descrevem o que a seção responde. Quem lê só títulos e frases em negrito entende o projeto | D | Revisão |
| RNF03 | Linguagem | Português natural, primeira pessoa. Termo técnico explicado na primeira vez, no próprio texto | D | Revisão |
| RNF04 | Densidade | Nenhum vão sem função maior que 96 px, dentro ou entre blocos. Passo com interação usa a largura toda; os demais põem texto e figura lado a lado | D | Medição em 1024, 1360 e 1600 px |
| RNF05 | Economia | Nenhum fato repetido no mesmo nível de leitura. A resposta curta e a conclusão são a exceção | D | Revisão |
| RNF06 | Hierarquia | Vermelho só no que o texto do passo afirma. A mesma coisa tem a mesma cor em todas as figuras do projeto | D | Inspeção |
| RNF07 | Gráficos | Forma escolhida pela pergunta. Barras partem do zero. Um eixo só. Rótulo direto antes de legenda. Nada colide | D | Revisão e teste de colisão |
| RNF08 | Consistência | Mesma ordem de página, mesmos componentes e uma escala única de tamanhos nos 8 projetos | D | Inspeção de tokens |
| RNF09 | Acessibilidade | WCAG 2.2 AA: contraste, teclado, foco visível, nome acessível, zoom de 200%, informação nunca só pela cor | D | axe e teste de teclado |
| RNF10 | Toque | Alvos de 44 px nos controles principais e nunca menores que 24 px | D | Medição automática |
| RNF11 | Movimento | Só para mostrar causa, ordem ou caminho. A figura se desenha uma vez, quando entra na tela. Respeita movimento reduzido | D | Teste automático |
| RNF19 | Uso da tela | De 1280 a 1920 px, o conteúdo ocupa ao menos 85% da largura, sem alongar as linhas de texto | D | Teste automático |
| RNF12 | Responsivo | Sem rolagem lateral de 320 a 1920 px. No celular, a figura vem logo depois do texto do passo | D | Teste automático |
| RNF13 | Desempenho | LCP até 2,5 s, CLS até 0,1 e INP até 200 ms em celular simulado | D | Lighthouse |
| RNF14 | Verdade | Todo número vem de arquivo versionado. Toda limitação documentada continua no site. Toda porcentagem diz de que total é | D | `pytest` e teste de cópia |
| RNF18 | Força das frases | A frase da home, a resposta curta e a conclusão não afirmam mais do que os passos mostram | D | Checagem de fatos por quem não escreveu |
| RNF15 | Privacidade | Fontes servidas pelo próprio site, sem rastreio | D | Inspeção de rede |
| RNF16 | Identidade | Paleta concreto. Sem frase de efeito, sem nome gigante, sem pedido de vaga, sem o texto "Engenharia de dados e ML" | D | Revisão |
| RNF17 | Manutenção | Texto separado do componente. Figuras reaproveitam um conjunto pequeno de peças | D | Revisão de código |

## De onde vieram

| Origem | Requisitos |
|---|---|
| Pedidos de Anderson | RF04, RF11 a RF17, RNF03 a RNF07, RNF16 |
| Regras do repositório (AGENTS.md) | RF15, RF19, RF20, RNF14 |
| Testes e inspeções anteriores | RF02, RF05, RF33, RNF01 |
| [NN/g: leitura em camadas](https://www.nngroup.com/articles/layer-cake-pattern-scanning) | RNF02 |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | RF06, RNF09 a RNF12 |
| [Core Web Vitals](https://web.dev/articles/vitals) | RNF13 |

## Fora do escopo

Estudo novo, Pix, deploy em nuvem, currículo em PDF, blog. Os números publicados não mudam.

## O que a crítica mudou

Quatro análises separadas, em 31/12/2026: visual e gráficos, leitura a frio, checagem de fatos (cerca de 190 afirmações) e medição.

| Achado | O que foi feito |
|---|---|
| 17 de 33 passos com vão no texto; o pior, 610 px | Passos interativos em largura total. O pior vão agora é de 94 px, em 1360 e 1600 px |
| 25 frases erradas, fortes demais ou imprecisas | Corrigidas no texto e nas figuras |
| "Chance de ser acaso" não é o que um valor-p diz | Título, texto e figura refeitos |
| Sem a tag de largura, o celular mostrava a página de computador encolhida | Tag incluída. Sem rolagem lateral de 320 a 1600 px |
| Negritos anunciavam o próximo passo em vez de contar o achado | Todos reescritos |
| Vermelho mudava de sentido entre figuras | Uma cor por coisa em cada projeto |

**Sugestões recusadas, e por quê:**
- Cortar a versão resumida para 450 palavras: Anderson achou os textos curtos demais antes. O limite ficou em 3 minutos.
- Baixar a prioridade do grafo e do bloco de manutenção na home: são o que diferencia o site, e Anderson aprovou os dois.

**Depois da aprovação,** Anderson pediu mais detalhe em tudo. Cada passo da leitura detalhada ganhou "Como fiz, passo a passo" com os números reais, mais notas, o código e a tabela da figura.

**Ainda sem verificação:** RNF13 (Lighthouse em celular simulado; só o CLS tem teste) e o teste com pessoas (T1 a T6).

## Erro encontrado no site atual

O site e a documentação dizem que 1.285 pedidos têm itens de mais de um vendedor. Contando de novo nos arquivos originais, são **1.278**. O número "65 pedidos com vendedores em mais de um estado" também não bate com a recontagem, que dá 509. Corrigido no PR #117.

## Referências de desenho

- [NN/g](https://www.nngroup.com/articles/layer-cake-pattern-scanning): títulos que contam a história para quem só passa os olhos.
- [Datawrapper](https://www.datawrapper.de/blog/text-in-data-visualizations): explicação perto da marca, poucas legendas.
- [Our World in Data](https://ourworldindata.org/much-better-awful-can-be-better): uma afirmação e um gráfico por seção.
- [The Pudding](https://pudding.cool/process/responsive-scrollytelling/): figuras empilhadas quando cada passo se sustenta sozinho, e nada que dependa só do mouse.
- [Distill](https://distill.pub/2020/communicating-with-interactive-articles/): detalhe quando a pessoa pede.
- [FT Visual Vocabulary](https://github.com/Financial-Times/chart-doctor/tree/main/visual-vocabulary): a forma do gráfico vem da pergunta.
