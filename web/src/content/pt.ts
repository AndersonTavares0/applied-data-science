import type { SiteContent } from './types'

export const pt: SiteContent = {
  lang: 'pt',
  htmlLang: 'pt-BR',
  nav: {
    skip: 'Pular para o conteúdo',
    home: 'Início',
    projects: 'Estudos',
    collection: 'Caso Olist',
    collectionTested: 'Arquivo',
    collectionReliability: 'Caso Confiabilidade e ML',
    archive: 'Arquivo',
    method: 'Método',
    about: 'Sobre',
    allProjects: 'Todos os estudos',
    menu: 'Menu',
    close: 'Fechar menu',
    language: 'Idioma',
    switchLanguage: 'View in English',
    themeLight: 'Mudar para o tema claro',
    themeDark: 'Mudar para o tema escuro',
    search: 'Buscar',
    searchPlaceholder: 'Ir para uma página ou executar uma ação…',
    searchEmpty: 'Nada encontrado.',
    collapse: 'Recolher barra lateral',
    expand: 'Expandir barra lateral',
    compact: 'Usar densidade compacta',
    comfortable: 'Usar densidade confortável',
    groupPages: 'Páginas',
    groupActions: 'Ações',
    onThisPage: 'Nesta página',
    backToProjects: 'Voltar aos estudos',
    projectNav: 'Navegação dos estudos',
    nextProject: 'Próximo estudo',
    previousProject: 'Estudo anterior',
    source: 'Fonte',
    sourceNote: 'Todo número é reproduzível a partir do SQL e dos scripts versionados.',
    dataLicence: 'Dados: Olist, CC BY-NC-SA 4.0',
    builtWith: 'Feito com React, TypeScript, Tailwind e Recharts',
    contact: 'Contato',
    notFoundTitle: 'Esta página não existe.',
    notFoundBody: 'O link pode estar antigo, ou a página pode ter mudado. Dois casos-âncora, o arquivo metodológico e os oito estudos continuam aqui.',
    notFoundCta: 'Ir para a página inicial',
  },
  cases: {
    olist: {
      metaTitle: 'Caso de operações Olist — Applied Data Science',
      metaDescription:
        'Uma história de decisão encadeada em 99.441 pedidos da Olist: atraso e insatisfação, o que dizem as reclamações, rota contra período e os limites da previsão.',
      title: 'Quando a promessa quebra, onde está o problema?',
      lead:
        'Um marketplace brasileiro, 99.441 pedidos entre setembro de 2016 e outubro de 2018. Quatro estudos seguem uma pergunta da nota de avaliação até a reclamação escrita, da rota agregada até o calendário, e por fim até o que um modelo de checkout pode e não pode sustentar.',
      takeawayLabel: 'Aprendizado principal',
      takeaway:
        'O atraso na entrega é onde a diferença observada nas notas se concentra — pedidos atrasados têm média de 2,27 estrelas contra 4,29 no prazo — e o atraso se concentra no corredor São Paulo → Rio, sobretudo no 4º tri de 2017 e no 1º de 2018, uma janela escolhida depois de ler a série. Fora desse episódio, o gap dentro do vendedor cai para +0,7 pp.',
      caveatLabel: 'Ressalva principal',
      caveat:
        'É uma associação, não uma causa. O conjunto não tem identificador de transportadora, os conjuntos de vendedores diferem entre recortes e a janela do episódio é post hoc. Os dados localizam o problema; não identificam o que aconteceu.',
      primaryCta: 'Começar pelo Estudo 01',
      blocks: [
        {
          id: 'promise',
          heading: 'A promessa e a insatisfação',
          body: [
            'O Estudo 01 mede 96.476 entregas: 6.535 chegam depois da data prometida, 6,77%. Pedidos atrasados têm média de 2,27 estrelas contra 4,29 no prazo, e acima de uma semana de atraso cerca de 80% dos avaliadores dão uma ou duas estrelas contra 9,27% no prazo. A promessa é conservadora em média — um pacote chega 11,88 dias antes — mas não está calibrada corredor a corredor.',
            'Quase todo cliente compra uma vez: 96,9% de 96.096 clientes fizeram um pedido nesta janela de 25 meses. O valor de pagamento registrado é R$ 16,0 mi, um total de pagamentos e não receita realizada; o frete é 14,1% disso.',
          ],
          studySlug: 'retail-analytics',
          linkLabel: 'Ler Estudo 01: análise de fulfillment',
          takeaway:
            'A diferença de nota é observada nos registros; não é um comparativo com todos os outros fatores.',
        },
        {
          id: 'complaints',
          heading: 'O que as reclamações realmente dizem',
          body: [
            'O Estudo 03 lê 9.139 comentários selecionados de 1–2 estrelas de pedidos entregues. O corpus é selecionado pelo desfecho antes de qualquer tópico ser ajustado: 57,57% dos pedidos atrasados e 39,07% dos pontuais têm comentário escrito, e pedidos atrasados são 6,8% das entregas mas 29,7% das reclamações.',
            'Pedidos no prazo respondem por 70,3% das reclamações; 68,9% delas são sobre produto. Reclamações de atrasados apontam para o outro lado: entrega e não recebimento são 65,7% contra 18,5%, enquanto tópicos de produto são 18,1% contra 68,9%. São duas filas, não um único balde de baixa satisfação.',
          ],
          studySlug: 'voice-of-customer',
          linkLabel: 'Ler Estudo 03: tópicos de reclamações',
        },
        {
          id: 'route',
          heading: 'Rota ou período?',
          body: [
            'O Estudo 04 compara cada vendedor de São Paulo consigo mesmo entre destinos. O gap dentro do vendedor é +9,4 pp em todos os trimestres, +21,4 pp dentro do 4º tri de 2017 ao 1º tri de 2018 e +0,7 pp fora dele, com intervalo de 95% de −0,4 a 1,8. A janela do episódio foi escolhida depois de ler a série (post hoc).',
            'Outros destinos também pioraram nesses trimestres, o Rio mais. Os dados localizam um episódio e um corredor; não isolam rota de período, não descartam variação dos vendedores ao longo do tempo e não nomeiam uma causa.',
          ],
          studySlug: 'route-or-period',
          linkLabel: 'Ler Estudo 04: rota ou período',
        },
        {
          id: 'prediction',
          heading: 'Predição e seus limites',
          body: [
            'O Estudo 02 pergunta se dados do checkout conseguem ordenar pedidos atrasados. Em 32.150 pedidos de uma amostra temporal, a regressão logística alcança ROC AUC 0,685; os 10% de maior risco concentram 19,7% dos atrasos, 1,97× a taxa base, com 8,7% de precisão. Os 5% do topo são menos precisos que os 10%.',
            'O veredito é no-go para implantação: o lift é modesto, não há modelo de custo e a classe do modelo não está decidida. O estudo é útil como caso de vazamento e avaliação honesta — a versão anterior parecia melhor porque sua regra de treino descartava pedidos lentos em trânsito.',
          ],
          studySlug: 'late-delivery',
          linkLabel: 'Ler Estudo 02: risco de atraso',
        },
      ],
      methodHeading: 'Método e limites',
      methodSummary:
        'Todo número vem de marts dbt testados e exportações JSON versionadas. O pipeline completo, a política de evidência, os limites compartilhados e os comandos de reprodução estão na página Método; cada estudo mantém suas ressalvas ao lado do resultado.',
      limitsSummary:
        'Nenhuma afirmação causal sobre atraso, sem transportadora nem registro de eventos, sem receita realizada, sem população de clientes além de quem reclamou e sem recomendação de implantação para o score de risco. O estudo é exploratório, não pré-especificado.',
      methodLinkLabel: 'Ler o método e os limites compartilhados',
    },
    reliability: {
      metaTitle: 'Caso de confiabilidade e sistemas de ML — Applied Data Science',
      metaDescription:
        'Dois módulos independentes sob uma tese: verificação que prova que o pipeline reconstrói e captura falhas (Estudo 07) e um estudo de decisão de SLM na borda que precifica nuvem contra uma GPU de 4 GB (Estudo 09).',
      title: 'Primeiro verificação, depois decisão',
      lead:
        'Dois módulos independentes sob uma tese: sistemas devem provar suas promessas sob restrição. O Estudo 07 volta a verificação para dentro do pipeline de CI deste repositório. O Estudo 09 usa essa disciplina para decidir quando um SLM local de 4 GB na borda vence APIs econômicas em nuvem — e quando não vence.',
      takeawayLabel: 'Aprendizado principal',
      takeaway:
        'A verificação conquista o direito de decidir. O Estudo 07 mede 10/10 reconstruções do pipeline de verificação em amostra sintética com uma impressão SHA-256 e 15/15 falhas controladas detectadas e recuperadas; o Estudo 09 então encontra que em 21,75M tok/mês a nuvem custa $3,30/mês contra $83,57/mês para um nó de borda de 4 GB com operação, com air-gap/LGPD sem saída de dados como exceção GO.',
      caveatLabel: 'Ressalva principal',
      caveat:
        'Os dois módulos compartilham uma disciplina, não um KPI. O Estudo 07 é um repositório em amostras sintéticas com n pequeno; o Estudo 09 é um testbed de uma GTX 1050 Ti mais um cenário hipotético VarejoSul e tarifas datadas. Telemetria medida, pilotos parciais, trilhas defensivas não medidas e economia de cenário permanecem separados.',
      primaryCta: 'Começar pelo Estudo 07',
      blocks: [
        {
          id: 'verification',
          heading: 'Verificação e CI',
          body: [
            'O Estudo 07 roda o próprio pipeline de verificação do repositório em 25 runners limpos ubuntu-24.04 sem cache. Todas as 10 reconstruções sucedem (10/10, IC 95% exato de Clopper–Pearson 69,2%–100%) e produzem uma impressão SHA-256; o tempo mediano de reconstrução é 31,1 s. Todos os 15 drills de falha controlada são detectados e recuperados (15/15, 5/5 por cenário, IC 95% 47,8%–100%).',
            'O escopo é estreito de propósito: um repositório, amostras sintéticas, efeito teto em drills determinísticos e um desvio de protocolo documentado na execução #52747211762 corrigido no PR #91. Os módulos AWS em Terraform são validados apenas com mock_provider; nenhum apply real é alegado.',
          ],
          studySlug: 'pipeline-reliability',
          linkLabel: 'Ler Estudo 07: confiabilidade do pipeline',
          takeaway:
            'Reconstruções reprodutíveis e falhas recuperáveis são evidência para este harness, não uma lei universal de confiabilidade.',
        },
        {
          id: 'decision',
          heading: 'A decisão sobre SLM na borda',
          body: [
            'O Estudo 09 precifica um SLM local de 4 GB na borda contra APIs econômicas em nuvem usando telemetria de GTX 1050 Ti fixada por SHA-256 do llm-research-bench e a rubrica pré-especificada da ADR 0017. No volume VarejoSul Ops (21,75M tok/mês), a nuvem vence todos os 10.000 sorteios Monte Carlo da linha de base: Gemini 2.5 Flash-Lite $3,30/mês e GPT-4o-mini $4,95/mês contra $83,57/mês na borda com 4 h/mês de operação ($13,57 com 0 h).',
            'A matriz de 7 cenários não é um veredito único: o cenário SaaS padrão (1) é NO-GO, o de extração JSON air-gap/LGPD (2) é GO, lote em alto volume e a cascata em 2 níveis são CONDICIONAIS, multi-agente em 3 etapas e chatbots abertos são NO-GO, e o cenário 7 — SLM customizado contra n8n + API em nuvem — é GO para orquestrar abaixo do equilíbrio. JSON Schema estrito atinge 30/30 saídas válidas contra 18/30 no json_object irrestrito; as suítes defensivas seguem não medidas e No-Go.',
          ],
          studySlug: 'slm-viability',
          linkLabel: 'Ler Estudo 09: viabilidade de SLM na borda',
          takeaway:
            'A decisão depende de volume, regras de air-gap/LGPD e custo de operação; não é “local é mais barato”.',
        },
      ],
      methodHeading: 'Método e limites',
      methodSummary:
        'Ambos os módulos registram regras de decisão, fronteiras de amostra e proveniência antes dos vereditos principais, e versionam p07.json e p09.json para verificação offline. O pipeline completo, os níveis de evidência e os comandos de reprodução estão na página Método.',
      limitsSummary:
        'Testbeds de ambiente único, amostras pequenas com intervalos largos, economia de cenário em vez de logs de produção, trilhas defensivas de segurança não medidas e nenhum KPI combinado entre os dois módulos.',
      methodLinkLabel: 'Ler o método e os limites compartilhados',
    },
  },
  archive: {
    metaTitle: 'Arquivo metodológico — Applied Data Science',
    metaDescription:
      'Dois testes nulos pré-especificados em dados públicos brasileiros: regras, referências e regras de decisão fixadas no git antes de qualquer resultado, ambos terminando sem evidência de diferença.',
    title: 'Arquivo metodológico',
    lead:
      'Dois testes nulos pré-especificados em dados públicos brasileiros. Regras, grupos, referências e regras de decisão foram escritos no repositório antes de qualquer erro ou cobertura ser calculado — uma pré-especificação interna registrada no git, não um registro externo. Os dois testes terminaram sem evidência de diferença e ambos são publicados assim.',
    badgeLabel: 'Pré-especificado · nulo',
    fields: {
      estimand: 'Estimando',
      baseline: 'Referência',
      decisionRule: 'Regra de decisão',
      effectiveN: 'n efetivo',
      sensitivity: 'Sensibilidade',
      attrition: 'Atrito',
      wouldChange: 'O que mudaria a conclusão',
    },
    studies: [
      {
        slug: 'focus-vs-naive',
        number: '05',
        title: 'O Focus supera uma regra ingênua?',
        question:
          'A mediana da pesquisa Focus, compilada pelo Banco Central, supera uma regra que não precisa de pesquisa?',
        estimand:
          'Erro da mediana da pesquisa Focus para a inflação IPCA do ano calendário (2002–2025), por origem trimestral, contra duas referências sem pesquisa.',
        baseline: 'O último IPCA de 12 meses publicado e o IPCA do ano calendário anterior.',
        decisionRule:
          'O Focus só é melhor se o RMSE relativo ficar abaixo de 1 e o teste de Diebold-Mariano corrigido por Holm rejeitar a 0,05 na família pré-especificada de oito células (sete testes distintos; as duas linhas de janeiro coincidem). Caso contrário: sem evidência de diferença.',
        effectiveN:
          '24 metas anuais (2002–2025), quatro origens por ano, duas referências: oito células principais mas sete testes distintos. Datas vizinhas de pesquisa são quase duplicatas e não são tratadas como independentes.',
        sensitivity:
          'Quatro sensibilidades pré-especificadas: sem 2015 e 2021, 2000–2025, baseCalculo = 1 e datas de divulgação aproximadas. Sem 2015 e 2021, outubro contra o ano anterior chega a Holm 0,049; é uma sensibilidade, não o resultado principal.',
        attrition:
          'Sem atrito de painel: as metas anuais são avaliadas onde há dado. 2000 e 2001 aparecem apenas na sensibilidade mais ampla.',
        wouldChange:
          'Uma célula principal que sobrevivesse a Holm com RMSE relativo abaixo de 1 autorizaria “o Focus é melhor”. Uma direção oposta significativa autorizaria “o Focus é pior”. Nenhuma ocorreu.',
        cta: 'Ler Estudo 05',
      },
      {
        slug: 'cvm-leverage',
        number: '06',
        title: 'A alavancagem previu a queda da cobertura de juros?',
        question:
          'Entre as empresas listadas não financeiras, a cobertura de juros caiu mais nas muito alavancadas entre 2020 e 2025?',
        estimand:
          'Diferença na variação mediana da cobertura de juros (2020–2025) entre empresas listadas não financeiras de alta e baixa alavancagem.',
        baseline:
          'A variação mediana do grupo de baixa alavancagem no mesmo período; o grupo intermediário é reportado mas não entra na comparação principal.',
        decisionRule:
          'Uma diferença só é reportada contra o intervalo de confiança e o teste de permutação pré-especificados. Se o intervalo de 95% incluir zero, o relatório diz sem evidência de diferença, não que os grupos são iguais.',
        effectiveN:
          '235 empresas com cobertura definida nos dois anos: 78 de alta alavancagem e 79 de baixa. A diferença principal é +0,44 com intervalo de 95% de −0,63 a 1,46 e p = 0,106.',
        sensitivity:
          'Sensibilidades pré-especificadas incluem quartis, ano final 2023, demonstrações individuais, uma referência estratificada e um placebo A–M contra N–Z (com 2W ECOBANK S.A. excluída do recorte por letra). A estimativa pontual muda de sinal entre especificações; nenhuma derruba o veredito principal.',
        attrition:
          '139 de 374 empresas não financeiras saem do painel: 127 não têm demonstração em um dos dois anos e 12 têm nos dois sem cobertura definida em ambos. Quem sai não é observado, então sobrevivência é um limite declarado.',
        wouldChange:
          'Um intervalo de 95% excluindo zero na direção da hipótese autorizaria “a cobertura de juros caiu mais nas empresas muito alavancadas”. A estimativa pontual tem o sinal oposto, então o resultado não é nem uma confirmação fraca.',
        cta: 'Ler Estudo 06',
      },
    ],
    lessonsHeading: 'Lições sobre poder e seleção',
    lessonsIntro:
      'Um resultado nulo é uma afirmação sobre o desenho, não uma prova de que não há nada lá.',
    lessons: [
      {
        title: 'O poder estatístico faz parte do resultado',
        body:
          'Com 24 metas anuais ou 235 empresas divididas em dois grupos, um intervalo pode incluir zero enquanto a estimativa pontual ainda aponta para algum lugar. Reportar o intervalo, o n efetivo e a sensibilidade é mais honesto do que transformar “não significativo” em “sem efeito”.',
      },
      {
        title: 'Seleção e atrito decidem quem entra no teste',
        body:
          'O Estudo 06 observa só empresas com demonstração e cobertura definida nos dois anos; 139 de 374 saem do painel. O Estudo 05 trata metas anuais, não linhas de pesquisa, como unidade. Quem entra no denominador é uma descoberta a declarar, não uma nota de rodapé.',
      },
      {
        title: 'Pré-especificação é prova, não decoração',
        body:
          'A regra de decisão foi fixada antes dos números, incluindo o desfecho em que nada é encontrado. Uma sensibilidade que cruza a linha é reportada ao lado do resultado principal e não o substitui.',
      },
    ],
    provenanceHeading: 'Proveniência',
    provenanceNote:
      'Os dois estudos usam dados públicos brasileiros (BCB, IBGE e CVM; ODbL, creditados e não redistribuídos). Relatórios e scorecards são versionados; o código é MIT. A URL original de afirmações testadas continua funcionando e leva até aqui.',
    studyLinkLabel: 'Ler estudo',
  },
  method: {
    metaTitle: 'Método e evidência — Applied Data Science',
    metaDescription:
      'O pipeline compartilhado de arquivos brutos a marts testados e exportações JSON versionadas, a política de evidência, limites compartilhados, comandos de reprodução, licenças, proveniência e registros de decisão.',
    title: 'Método e evidência',
    lead:
      'A análise vale o que vale o caminho do arquivo bruto até o número na página. Esta página documenta o pipeline compartilhado, a política de evidência, os limites que acompanham cada afirmação, os comandos que reproduzem os artefatos e a proveniência por trás deles.',
    pipelineHeading: 'Do arquivo bruto à página publicada',
    pipelineIntro:
      'Nada neste site é digitado à mão a partir de um notebook. Cada etapa é scriptada e testada, e o frontend lê JSON versionado em vez de consultar um banco.',
    pipelineSteps: [
      {
        step: 'raw',
        body:
          'CSVs brutos ou telemetria upstream fixada permanecem como texto. Download e revisão fixada são scriptados; a Olist tem cerca de 126 MB e nunca é versionada.',
      },
      {
        step: 'dbt',
        body:
          'O staging converte por macros seguras que tratam células vazias como NULL. Os marts trazem descrições, chaves testadas e asserções singulares para regras de negócio.',
      },
      {
        step: 'testes',
        body:
          'dbt build roda modelos e testes juntos (99 testes de dados da Olist). Testes em Python cobrem contratos de dados, divisões temporais, métricas, análise de texto, backup/restore e paridade offline de artefatos sem rede nem banco.',
      },
      {
        step: 'export',
        body:
          'Python lê marts testados e escreve artefatos JSON versionados (web/src/data/p01–p09.json). Checagens offline confirmam que as exportações batem com os construtores.',
      },
      {
        step: 'site',
        body:
          'React + TypeScript + Vite lê o JSON versionado. Gráficos e figuras derivam os números visíveis dos artefatos, e o site compila sem banco de dados.',
      },
    ],
    evidenceHeading: 'Política de evidência',
    evidenceIntro:
      'Cada resultado carrega seu escopo e sua limitação, e os níveis de evidência ficam separados.',
    evidenceItems: [
      {
        title: 'O status acompanha a afirmação',
        body:
          'Cada estudo é rotulado como descritivo, preditivo · no-go, exploratório · post hoc, pré-especificado · nulo, pré-especificado · descritivo ou pré-especificado · estudo de decisão. Um selo nunca substitui a afirmação.',
      },
      {
        title: 'Decisão primeiro, pré-especificação como prova',
        body:
          'Os Estudos 05, 06, 07 e 09 escrevem pergunta, grupos, referência, regra de decisão e fronteira de amostra em uma ADR antes do veredito principal. A pré-especificação é interna ao git, não um registro externo, e o texto diz isso.',
      },
      {
        title: 'Evidência medida, parcial e de cenário não são agregadas',
        body:
          'O Estudo 09 mantém separados telemetria de hardware fixada por SHA-256, pilotos parciais, suítes defensivas de cibersegurança não medidas e economia de cenário hipotética. O Estudo 07 mantém distintos os trials de CI, as checagens mock de Terraform e as checagens de observabilidade.',
      },
      {
        title: 'Nenhum KPI combinado artificial',
        body:
          'Os dois casos e o arquivo diferem em domínio, unidade e amostra. Compartilham uma disciplina, não uma população, então vereditos nunca são agregados em um único score.',
      },
    ],
    limitsHeading: 'Limites compartilhados no site',
    limitsIntro: 'Estes limites aparecem repetidos onde importam, não guardados aqui.',
    limits: [
      'Nenhuma afirmação causal a partir de dados observacionais. A Olist localiza um episódio e um corredor; não tem transportadora, série de volume de encomendas nem registro de eventos.',
      'Recortes e testbeds únicos. A Olist termina em 17 de outubro de 2018; o Estudo 07 é um repositório em amostras sintéticas; o Estudo 09 é uma GTX 1050 Ti mais um cenário hipotético.',
      'Amostras pequenas e intervalos largos. O Estudo 07 reporta intervalos de Clopper–Pearson com n = 10 e n = 5; o Estudo 05 tem 24 metas anuais; o estimador de ML do Estudo 09 tem n = 7 modelos.',
      'A seleção é declarada antes do resultado. Comentários escritos da Olist são selecionados pelo desfecho e por quem escolheu escrever; atrito da CVM e duplicação de linhas de pesquisa são explícitos.',
      'Economia de cenário não é log de produção. Tarifas e energia são datadas; a escala multi-nó é extrapolação, não benchmark de cluster.',
      'Trilhas não medidas continuam No-Go. Aplicações reais na AWS e suítes defensivas de cibersegurança seguem não verificadas.',
    ],
    commandsHeading: 'Reproduzir os artefatos',
    commandsIntro:
      'O task runner carrega .env e define PYTHONPATH. Estes são os comandos centrais; cada página de estudo lista seus próprios passos de reprodução.',
    commands: [
      {
        label: 'Ambiente e dados',
        code: [
          'uv run python tasks.py doctor',
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
        ],
      },
      {
        label: 'Construir e verificar',
        code: [
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py test',
          'uv run python tasks.py pipeline',
        ],
      },
      {
        label: 'Exportar e site',
        code: [
          'uv run python tasks.py web-export',
          'cd web && npm run typecheck && npm run build',
          'uv run python web/scripts/export_data.py --check --offline',
        ],
      },
    ],
    commandsNote:
      'A porta do banco no host é 5433, não 5432. dbt build, nunca dbt run. Colunas brutas ficam como texto; a conversão acontece no staging.',
    provenanceHeading: 'Licenças, proveniência e decisões',
    provenanceIntro:
      'O código é MIT. Cada conjunto mantém sua própria licença e atribuição, e os registros de decisão ficam em docs/decisions.',
    provenanceItems: [
      {
        title: 'Conjunto Olist',
        body:
          'CC BY-NC-SA 4.0, não comercial, não redistribuído aqui. Agregados vêm de marts testados; nenhum texto bruto de avaliação é reproduzido.',
      },
      {
        title: 'Dados públicos brasileiros',
        body:
          'Focus do BCB, IPCA do IBGE e demonstrações da CVM são abertos (ODbL), creditados e baixados sob demanda em vez de versionados.',
      },
      {
        title: 'Amostras do Estudo 07',
        body: 'Amostras sintéticas de CI e validação mock_provider de Terraform; nenhum apply real na AWS.',
      },
      {
        title: 'Telemetria do Estudo 09',
        body:
          'Telemetria de GTX 1050 Ti fixada por SHA-256 do AndersonTavares0/llm-research-bench (MIT, commit d4fbafa), separada de trials empíricos e economia de cenário.',
      },
    ],
    adrHeading: 'Registros de decisão por estudo',
    adrIntro:
      'Cada estudo aponta para a ADR que fixa seu protocolo e para seu artefato de dados versionado.',
    pixHeading: 'Status do Estudo 08: Pix pausado',
    pixBody: [
      'O Estudo 08 (análise descritiva do Pix) está pausado upstream e não publicado. O coletor, os modelos dbt e os testes offline estão integrados, mas não existem relatório, artefato web nem números publicados.',
      'Os endpoints de transações do Olinda do BCB estão retornando erros upstream, então o workflow manual de atualização está desativado e a publicação espera uma execução ao vivo que passe pelos quatro portões de verificação. Nada do Estudo 08 aparece como descoberta ou número neste site.',
    ],
  },
  home: {
    metaTitle: 'Applied Data Science — Anderson Tavares',
    metaDescription:
      'Dois casos orientados a evidência e um arquivo metodológico: operações Olist em 99.441 pedidos e Confiabilidade & ML (verificação em CI e decisão de SLM na borda), cada um com artefatos e limites explícitos.',
    title: 'Construo sistemas de dados/ML cujas afirmações podem ser checadas — e mostro onde elas param.',
    lead:
      'Dois casos orientados a evidência: operações Olist, onde uma promessa atrasada, uma reclamação e um episódio de dois trimestres se encontram; e Confiabilidade & ML, onde a verificação em CI conquista o direito de decidir uma questão de SLM na borda. Cada resultado vem com seu artefato, seu nível de evidência e seu limite.',
    byline: {
      name: 'Anderson Tavares',
      role: 'Estudante de ciência de dados focado em engenharia de dados/ML e confiabilidade, com base em infraestrutura, cloud e DevOps.',
      linkLabel: 'Sobre',
    },
    primaryCta: 'Abrir o caso Olist',
    secondaryCta: 'Abrir Confiabilidade & ML',
    figure: {
      subtitle:
        'Parcela de pedidos entregues que chegaram atrasados (%) por trimestre de compra · vendedores de São Paulo.',
      withinSellerLabel: 'Gap dentro do vendedor vs linha de base SP → SP',
      inEpisodeLabel: 'Dentro do episódio',
      outsideLabel: 'Fora do episódio',
      overallLabel: 'Todos os trimestres',
      episodeTag: 'Episódio post hoc',
      legendRjEpisode: 'SP → RJ (episódio)',
      legendRjOther: 'SP → RJ (fora do episódio)',
      legendSp: 'SP → SP (referência)',
      ciLabel: 'IC 95%',
      sellersLabel: 'vendedores',
      nRjLabel: 'n (RJ)',
      nSpLabel: 'n (SP)',
      limitLabel: 'Limite declarado',
      limitBody:
        'A janela do episódio foi escolhida depois de ler a série (post hoc). Os conjuntos de vendedores diferem entre os recortes, e o conjunto não contém identificador de transportadora — portanto o dado localiza o episódio, mas não isola rota de período nem identifica a causa.',
      sourceLabel: 'Fonte: p04.json · ADR 0009',
      dataLinkLabel: 'p04.json',
      adrLinkLabel: 'ADR 0009',
      cta: 'Ler Estudo 04',
      tableSummary: 'Dados trimestrais por trás da figura',
      tableQuarter: 'Trimestre da compra',
      tableRj: 'Atraso SP → RJ %',
      tableSp: 'Atraso SP → SP %',
      tableNRj: 'n (RJ)',
      tableNSp: 'n (SP)',
      ariaIntro:
        'Gráfico de barras horizontais por trimestre comparando a parcela de atraso SP → RJ com a linha de base SP → SP.',
    },
    dossiers: {
      heading: 'Dois casos-âncora, dois vereditos separados',
      intro:
        'Eles compartilham uma disciplina — decisão primeiro, evidência ao lado de cada afirmação — não uma população nem um KPI combinado. Abra o que combina com a vaga.',
      olist: {
        label: 'Caso 01 · Operações Olist (Estudos 01–04)',
        title: 'Uma promessa atrasada, uma reclamação e um episódio',
        thesis:
          'Um marketplace, 99.441 pedidos. Quatro estudos encadeados seguem o problema da insatisfação até a reclamação escrita, depois testam se o padrão é rota ou período, e o que um modelo pode acrescentar com honestidade.',
        points: [
          'A data prometida é conservadora em média, mas 6,77% das entregas chegam atrasadas; pedidos atrasados têm média de 2,27 estrelas contra 4,29 no prazo.',
          '9.139 reclamações de nota baixa se dividem em duas filas: reclamações de atrasados são sobre o pacote (65,7% contra 18,5%), as de pedidos no prazo sobre o produto (68,9% contra 18,1%).',
          'O gap dentro do vendedor São Paulo → Rio é +21,4 pp em um episódio post hoc de dois trimestres e cai para +0,7 pp fora dele.',
          'Um score de risco no checkout alcança AUC 0,685 e lift de 1,97× no topo de 10% — um sinal modesto, no-go para implantação.',
        ],
        cta: 'Abrir o caso Olist',
      },
      reliability: {
        label: 'Caso 02 · Confiabilidade & ML (Estudos 07, 09)',
        title: 'A verificação conquista o direito de decidir',
        thesis:
          'Dois módulos independentes sob uma tese: sistemas devem provar suas promessas sob restrição. Primeiro verifique que o pipeline reconstrói e captura falhas; depois use essa disciplina para decidir quando um SLM de 4 GB na borda vence APIs em nuvem.',
        points: [
          '10/10 reconstruções do pipeline de verificação em amostra sintética (1 SHA-256, mediana 31,1 s) e 15/15 falhas controladas detectadas e recuperadas.',
          'Em 21,75M tok/mês, a nuvem custa $3,30/mês contra $83,57/mês para um nó de borda de 4 GB com operação; a nuvem venceu 10.000/10.000 sorteios Monte Carlo da linha de base.',
          'A matriz de 7 cenários é condicional: o cenário 2 (air-gap/LGPD) e o cenário 7 (SLM customizado vs n8n + API em nuvem) são GO; SaaS padrão, multi-agente e chatbots abertos são NO-GO.',
        ],
        cta: 'Abrir Confiabilidade & ML',
      },
    },
    archiveStrip: {
      heading: 'Arquivo metodológico: dois testes nulos pré-especificados',
      body:
        'Os Estudos 05 e 06 pediram que afirmações públicas sobrevivessem a regras escritas antes do resultado. Ambos terminaram sem evidência de diferença com baixo poder estatístico — e ficam separados, nunca agregados.',
      cta: 'Abrir o arquivo',
    },
    engineering: {
      heading: 'Prova de engenharia, depois da narrativa',
      body:
        'O pipeline é scriptado e testado de ponta a ponta: texto bruto, marts dbt testados, checagens offline de paridade, exportações JSON versionadas e um site estático que compila sem banco de dados.',
      steps: ['raw', 'dbt', 'testes', 'export', 'site'],
      methodCta: 'Método, política de evidência e comandos',
      docs: 'Documentação dbt',
      repo: 'Repositório no GitHub',
    },
    studies: {
      heading: 'Os oito estudos',
      intro:
        'Os dois casos-âncora acima são o caminho principal. Este índice mantém todos os estudos buscáveis e mostra o status de evidência; as limitações fazem parte de cada estudo.',
      search: 'Filtrar estudos',
      all: 'Todos',
      filterOlist: 'Olist (01–04)',
      filterArchive: 'Arquivo (05–06)',
      filterReliability: 'Confiabilidade & ML (07, 09)',
      empty: 'Nenhum estudo corresponde a estes filtros.',
      clear: 'Limpar filtros',
      countLabel: 'estudos exibidos',
      legendSummary: 'Legenda de status de evidência',
      columns: { question: 'Pergunta e estudo', evidence: 'Evidência', verdict: 'Veredito / resultado' },
      pixNote:
        'O Estudo 08 (Pix) está pausado upstream e não publicado; aparece apenas como nota de status na página Método e não contribui com números aqui.',
    },
    evidenceLegend: {
      descriptive: 'Medido ou descrito a partir de dados observados; associacional.',
      predictive: 'Um modelo avaliado com honestidade; veredito no-go quando a implantação não se justifica.',
      'post-hoc': 'Recorte exploratório escolhido depois de ler os dados.',
      'pre-specified-null': 'Regras fixadas antes do resultado; sem evidência de diferença.',
      'pre-specified-descriptive':
        'Protocolo fixado antes da execução; medição descritiva de engenharia.',
      'decision-study':
        'Estudo de decisão pré-especificado; telemetria medida separada de cenários.',
    },
    closing: {
      heading: 'Medir é a parte fácil. Decidir o que o número significa é o trabalho.',
      body:
        'Se você está contratando para vagas de início de carreira em engenharia de dados/ML ou confiabilidade — com base em infraestrutura, cloud e DevOps — os pipelines, as checagens de CI, os registros de decisão e as ressalvas são o que eu mais gostaria de discutir.',
      cta: 'Sobre e contato',
    },
    projectsHeading: 'Estudos',
    projectsIntro:
      'Cada estudo de caso declara a pergunta, o escopo, o método, o resultado e o que os dados não sustentam. As limitações fazem parte do argumento, não são uma nota de rodapé.',
    projects: [
      {
        slug: 'retail-analytics',
        number: '01',
        kind: 'Medido',
        title: 'Análise de Desempenho e Cumprimento de Pedidos em E-commerce',
        question: 'Quais fatores estão associados à satisfação do cliente e à recompra?',
        headline: 'R$ 16,0 mi de valor de pagamento registrado. 96,9% dos clientes compram uma única vez.',
        headlineNote:
          'O atraso se concentra no corredor São Paulo → Rio: 14,17% de atraso, contra 4,66% dentro de São Paulo. O Projeto 04 mostra que a maior parte da diferença cai no 4º tri de 2017 e no 1º de 2018. O padrão é associativo; os dados não identificam a transportadora nem a causa.',
        method: 'PostgreSQL · dbt · SQL · Python',
        tags: ['dbt', 'PostgreSQL', 'coortes', 'entrega'],
        cta: 'Ler o estudo de caso',
      },
      {
        slug: 'late-delivery',
        number: '02',
        kind: 'Previsto',
        title: 'Previsão de Risco de Atraso e Validação Temporal',
        question: 'No momento da compra, é possível ordenar os pedidos pelo risco de atrasar?',
        headline: 'AUC 0,685. Os 10% de maior risco concentram 19,7% dos atrasos.',
        headlineNote:
          'Isso é 1,97× a taxa base — um sinal de ranking modesto, não uma fila pronta para produção. Os 5% do topo são menos precisos que os 10%.',
        method: 'Python · pandas · scikit-learn',
        tags: ['amostra temporal', 'calibração', 'capacidade', 'no-go'],
        cta: 'Ler o estudo de caso',
      },
      {
        slug: 'voice-of-customer',
        number: '03',
        kind: 'Ouvido',
        title: 'Modelagem de Tópicos de Reclamações e Análise Comparativa',
        question: 'Do que falam 9.139 reclamações escritas, e como os pedidos atrasados diferem?',
        headline: 'Reclamações de atrasados são sobre o pacote: 65,7% contra 18,5%.',
        headlineNote:
          'Reclamações de pedidos no prazo são sobre o produto: 68,9% contra 18,1%. O corpus é selecionado pelo desfecho, e o relatório declara isso antes do resultado.',
        method: 'Python · PLN · modelagem de tópicos com LDA',
        tags: ['LDA', 'composicional', 'seleção', 'auditoria'],
        cta: 'Ler o estudo de caso',
      },
      {
        slug: 'route-or-period',
        number: '04',
        kind: 'Testado',
        title: 'O atraso é da rota ou do período?',
        question: 'O atraso acompanha a rota São Paulo→Rio ou o calendário?',
        headline: 'A diferença dentro do vendedor é +21,4 pp no episódio definido a posteriori e +0,7 pp fora dele.',
        headlineNote:
          'Uma descrição exploratória do episódio, não um teste puro de rota contra período. Os vendedores diferem entre os recortes, e o conjunto não diz o que aconteceu.',
        method: 'SQL · dbt · Python · bootstrap',
        tags: ['dentro do vendedor', 'bootstrap', 'post hoc', 'revisão'],
        cta: 'Ler o estudo',
      },
      {
        slug: 'focus-vs-naive',
        number: '05',
        kind: 'Testado',
        title: 'O Focus supera uma regra ingênua?',
        question: 'A mediana de previsões da pesquisa Focus, compilada pelo Banco Central, supera uma regra que não precisa de pesquisa?',
        headline: 'O Focus erra menos em todas as origens, mas nenhum teste principal resiste a Holm; uma sensibilidade pré-especificada cruza em 0,049.',
        headlineNote:
          'Vinte e quatro alvos anuais, duas referências ingênuas e a correção de Holm. O RMSE relativo vai de 0,48 a 0,96. As oito células do resultado principal contêm sete testes distintos (as duas referências de janeiro coincidem) e nenhuma rejeita; sem 2015 e 2021 a sensibilidade de outubro contra o ano anterior chega a Holm 0,049.',
        method: 'Referências · Diebold-Mariano · Holm',
        tags: ['pré-especificado', 'referência', 'baixo poder'],
        cta: 'Ler o desenho do estudo',
      },
      {
        slug: 'cvm-leverage',
        number: '06',
        kind: 'Testado',
        title: 'A alavancagem previu a queda da cobertura de juros?',
        question: 'Entre as empresas listadas não financeiras, a cobertura de juros caiu mais nas muito alavancadas entre 2020 e 2025?',
        headline: 'Sem evidência de diferença, e a estimativa pontual tem o sinal oposto ao da hipótese.',
        headlineNote:
          'A variação mediana do grupo de alta alavancagem aponta para o outro lado (-0,09 contra -0,53, diferença de +0,44), mas o intervalo de 95% de -0,63 a 1,46 inclui zero e o p é 0,106. 235 empresas, e 139 de 374 saem do painel: 127 não têm demonstração em um dos dois anos e 12 têm nos dois sem cobertura definida em ambos.',
        method: 'Demonstrações da CVM · bootstrap · permutação',
        tags: ['pré-especificado', 'bootstrap', 'sobrevivência'],
        cta: 'Ler o estudo',
      },
      {
        slug: 'pipeline-reliability',
        number: '07',
        kind: 'Verificado',
        title: 'Confiabilidade e Reprodutibilidade do Pipeline',
        question: 'O pipeline de verificação deste repositório se reconstrói de forma determinística em runners limpos, e quão rápido suas proteções detectam e se recuperam de falhas controladas?',
        headline: '10/10 reconstruções do pipeline de verificação em amostra sintética (mediana 31,1 s, 1 SHA-256); 15/15 falhas controladas detectadas e recuperadas.',
        headlineNote:
          'Estudo de caso em CI de um único repositório com amostras sintéticas (execução #52748210516, commit c75d0bb). Intervalos largos de Clopper–Pearson (69,2%–100% para n = 10; 47,8%–100% para n = 5), efeito teto em simulações determinísticas e um desvio de protocolo documentado e corrigido no PR #91.',
        method: 'GitHub Actions · PostgreSQL · dbt · Clopper–Pearson',
        tags: ['pré-especificado', 'CI/CD', 'reprodutibilidade', 'falhas controladas'],
        cta: 'Ler o estudo',
      },
      {
        slug: 'slm-viability',
        number: '09',
        kind: 'Decidido',
        title: 'Estudo de Decisão: Viabilidade e Risco de SLMs na Borda',
        question: 'Quando um SLM local em 4 GB realmente vence APIs econômicas em nuvem, quando multi-agente falha e precisamos mesmo de um chatbot?',
        headline: 'Em 21,75M tok/mês, nuvem custa $3,30/mês vs $83,57/mês na borda local; exceções de alto volume e air-gap seguem condicionais.',
        headlineNote:
          'Telemetria de uma GTX 1050 Ti (4096 MiB) do llm-research-bench + cenário hipotético VarejoSul Ops. Gemma-4:E2B lidera com 34,3 palavras PT-BR/s; multi-agente e chatbots para 5 usuários são No-Go; trilhas defensivas seguem não medidas.',
        method: 'dbt · Pareto · Monte Carlo · Ridge LOO/LOGO · Simulador interativo',
        tags: ['pré-especificado', 'SLM', 'TCO', 'LGPD', 'multi-agente'],
        cta: 'Ler o estudo de decisão',
      },
    ],
  },

  projects: {
    'retail-analytics': {
      metaTitle: 'Análise de Desempenho e Cumprimento de Pedidos em E-commerce — Anderson Tavares',
      metaDescription:
        '99.441 pedidos da Olist em PostgreSQL e dbt: R$ 16,0 mi de valor de pagamento registrado, recompra de 3,12% e uma diferença de atraso no corredor São Paulo → Rio que cai sobretudo em dois trimestres.',
      kicker: 'Projeto 01 · Análise de Desempenho e Cumprimento de Pedidos em E-commerce',
      shortTitle: 'Análise de fulfillment',
      title: 'Análise de Desempenho e Cumprimento de Pedidos em E-commerce',
      deck:
        'Uma análise de 99.441 pedidos em dbt e PostgreSQL. Em uma janela de 25 meses quase todo cliente comprou uma vez, e o atraso se concentra em um corredor, sobretudo em dois trimestres. Os dados descrevem essa associação; não identificam a causa nem descartam variação dos vendedores ao longo do tempo.',
      heroStats: [
        { value: 'R$ 16,0 mi', label: 'de valor de pagamento registrado em 25 meses', note: 'Ticket médio de R$ 160,99; o frete é 14,1% disso. É valor pago, não receita realizada após reembolsos.' },
        { value: '96,9%', label: 'dos clientes compram uma vez', note: '3,12% compram de novo alguma vez; 0,48% no mês calendário seguinte.' },
        { value: '6,77%', label: 'das entregas atrasam', note: 'Pedidos atrasados têm média de 2,27 estrelas contra 4,29 no prazo.' },
      ],
      sectionLabels: {
        question: 'A pergunta',
        why: 'Por que importa',
        data: 'Dados e escopo',
        method: 'Método',
        findings: 'O que os dados mostram',
        implications: 'O que eu faria',
        limitations: 'Limitações',
        reproduction: 'Reproduzir',
      },
      tocTitle: 'Nesta página',
      question: [
        'A pergunta era quais fatores medidos nos registros estão associados à satisfação do cliente e à recompra, e não o que aconteceu. O marketplace tinha 99.441 pedidos e uma nota de avaliação para quase todos. Fatores candidatos como marketing, fidelidade e descontos não estão nos dados, então não puderam ser testados; a análise mede as associações que os registros sustentam.',
        'Três descobertas saíram disso. Nesta janela de 25 meses, 96,9% dos clientes nunca fizeram um segundo pedido. A data prometida é conservadora em média, embora as promessas variem muito por corredor. E a minoria de entregas atrasadas não se distribui igualmente pelo país: concentra-se em uma única travessia, e o Projeto 04 mostra a maior parte desse excesso em dois trimestres (uma janela escolhida depois de ler a série).',
      ],
      why: [
        'Nesta janela, 96,9% dos clientes nunca fazem um segundo pedido, então quase todo o valor de pagamento registrado vem de clientes de um pedido. É preciso separar três coisas: o valor de pagamento registrado (receita bruta antes de reembolsos e custos), a associação entre atraso e nota (experiência de entrega) e qualquer decisão de retenção ou aquisição. Os dados mostram baixa recompra em 25 meses, não a economia de aquisição nem se um programa de fidelidade se pagaria.',
        'Entre os desfechos de entrega medidos, pedidos atrasados recebem notas muito mais baixas: 2,27 estrelas contra 4,29 no prazo. É uma associação observada, não um comparativo com todos os outros fatores do marketplace, e não estabelece que o atraso seja o sinal mais forte possível de insatisfação.',
      ],
      data: [
        'O conjunto é o Olist Brazilian e-commerce dataset: 99.441 pedidos feitos entre setembro de 2016 e outubro de 2018, em nove tabelas relacionadas — pedidos, itens, pagamentos, avaliações, produtos, vendedores, clientes, geolocalização e tradução de categorias.',
        'A análise cobre 96.476 entregas com data de entrega observada. Pedidos sem essa data ficam em grupos separados em vez de imputados: cancelado ou indisponível, em aberto no snapshot e oito pedidos entregues sem data. Eles não são um único desfecho.',
        'Dois limites de escopo moldam todos os números. O recorte termina em 17 de outubro de 2018, então setembro e outubro de 2018 são meses parciais. As notas de avaliação são quase censitárias — 98.673 de 99.441 pedidos têm uma — mas nota não é comentário escrito. Só 57,57% dos pedidos atrasados e 39,07% dos pontuais têm comentário, e o Projeto 03 modela o corpus selecionado de 9.139 comentários de nota baixa. Não há dados de custo, margem, reembolso ou transportadora.',
        'A unidade de análise é o pedido para entrega, dinheiro e avaliações, e a pessoa (customer_unique_id) para recompra: 96.096 pessoas fizeram os 99.441 pedidos.',
      ],
      method: {
        intro: [
          'Todo número vem de um modelo testado em projects/01-retail-analytics/dbt_project. Os CSVs brutos entram no PostgreSQL com todas as colunas como texto; a conversão e o renomeio acontecem no staging do dbt, por macros que tratam uma célula vazia como NULL.',
        ],
        steps: [
          'Agregar três tabelas mais granulares antes de juntá-las. Itens, pagamentos e avaliações são mais granulares que um pedido; um join direto multiplica linhas e nada falha. Um pedido com quatro itens e três pagamentos contaria doze vezes.',
          'Construir marts para receita mensal, receita por categoria, desfechos de entrega, atraso por estado, atraso por corredor, retenção por coorte e RFM. Cada chave é testada com unique e not_null; as chaves estrangeiras usam testes de relationships.',
          'Medir o atraso em dias inteiros. A data prometida é meia-noite nos 99.441 pedidos, enquanto a data de entrega carrega horário. Comparar até o segundo classificava 1.292 pedidos errado.',
          'Rodar 99 testes de dados no dbt build, incluindo retenção do mês zero igual a 100%, concordância entre o flag de atraso e os dias de atraso, e a regra de que um prazo maior nunca pode tornar mais pedidos atrasados.',
        ],
      },
      findings: {
        intro: [
          'O valor de pagamento registrado foi de R$ 16.008.872,12 em 99.441 pedidos, média de R$ 160,99. O frete é R$ 2,25 mi, ou 14,1% do que os clientes pagaram. Novembro de 2017 é o maior mês, com R$ 1,19 mi (53% acima de outubro) em 7.544 pedidos — consistente com a Black Friday.',
        ],
        bullets: [
          'Quase todo cliente nesta janela comprou uma vez. 93.099 dos 96.096 clientes fizeram exatamente um pedido (96,88%), e 2.997 fizeram um segundo alguma vez (3,12%). Clientes de um pedido respondem por 94,1% do valor de pagamento registrado; os de recompra, por 5,9%. A janela de 25 meses trunca retornos posteriores, então isso descreve a janela e não prova que esses clientes nunca voltaram.',
          'Comprar de novo no mês calendário seguinte é 0,48%, e a retenção fica perto de 0,2% depois disso. Ela não cai de uma base alta; começa baixa. O deslocamento é um mês calendário, não uma janela de 30 dias, e a janela de 25 meses trunca quem voltaria mais tarde. O número é um piso.',
          'O RFM é reportado, mas é fraco. A frequência quase não varia quando 96,9% dos clientes compram uma vez, então o score de frequência é a contagem limitada a cinco, não um quintil. “Champions” significa comprou recentemente, gastou bem e voltou ao menos uma vez — 1.065 clientes, não um grande segmento fiel.',
          '6.535 de 96.476 entregas chegaram depois da data prometida, 6,77%. Pedidos atrasados têm média de 2,27 estrelas contra 4,29 no prazo. Depois de uma semana de atraso, cerca de 80% dos avaliadores dão uma ou duas estrelas, contra 9,27% no prazo.',
          'São Paulo atrasa em 4,49% de 40.495 entregas. O Rio de Janeiro atrasa em 12,10% de 12.353; a Bahia em 12,16%; o Ceará em 13,76%. O pedido entregue médio chega 11,88 dias antes, então a promessa é conservadora em média, mesmo variando de duração entre corredores.',
          'O tempo de despacho dos vendedores não explica a diferença sozinho. Eles despacham em cerca de três dias nos corredores com volume. Um vendedor do Rio entregando dentro do Rio atrasa 4,76% das vezes, próximo dos 4,66% de São Paulo. Isso torna o tempo de despacho ou a qualidade do vendedor uma explicação improvável como causa única, mas não descarta variação dos vendedores ao longo do tempo nem outros efeitos de vendedor; a contagem exata de vendedores pareados não está no artefato de rota versionado e por isso não é citada aqui.',
          'Agregado nos 25 meses, o corredor é onde o problema se concentra, e o Projeto 04 mostra que a maior parte cai no 4º tri de 2017 e no 1º de 2018. São Paulo → Rio carrega 8.129 das 12.353 entregas do Rio e atrasa 14,17%. Todo corredor interno com pelo menos 250 entregas fica em 4,8% ou menos. A mediana na travessia é 12,8 dias e o nonagésimo percentil é 31,0, então o problema está na cauda. É uma associação observada: o corredor indica onde investigar a transportadora e a transferência, não prova que a rota cause o atraso.',
          'As promessas variam entre corredores e não estão calibradas ao serviço observado. Dentro de São Paulo a promessa média é 17,9 dias, Rio → Rio 19,7, São Paulo → Minas Gerais 25,0, São Paulo → Distrito Federal 24,6 e São Paulo → Rio 27,0; o corredor mais distante São Paulo → Pará chega a 37,3 dias. São Paulo → Rio não é, portanto, um caso isolado de promessa curta, e nenhum corredor tem uma promessa exclusivamente apertada. Três dias a mais na promessa de São Paulo → Rio registrariam 11,60% em vez de 14,17%; sete a mais registrariam 8,37%.',
          'O valor dos itens por categoria soma R$ 13.591.643,70 contra R$ 16.008.872,12 de pagamentos porque conta apenas o preço do item. A diferença de R$ 2.417.228,42 é sobretudo frete (R$ 2.251.909,54); o resíduo de R$ 165.318,88 inclui R$ 162.591,95 de 775 pedidos que têm pagamento mas nenhuma linha de item. Não é erro. As dez maiores entre 74 categorias respondem por 62,4% do valor dos itens.',
          'A categoria do produto está ausente em 1.451 pedidos e 1.603 itens (R$ 179.535,28 em valor de itens). O mart normaliza categorias em branco para NULL e as rotula como sem categoria em vez de deixar uma categoria vazia; as três categorias sem tradução para o inglês mantêm o nome em português.',
          'O valor de pagamento registrado inclui pedidos cancelados e indisponíveis — 1.234 pedidos e R$ 269.735,11, cerca de 1,7% — porque houve pagamento registrado. Excluí-los seria uma definição diferente e igualmente defensável. O relatório declara qual está em uso.',
        ],
        outro: [
          'A estimativa do Rio é uma associação, não uma previsão causal. Um cenário ilustrativo explicita suas premissas: colocar as 12.353 entregas do Rio na taxa de atraso observada de São Paulo, 4,49%, contra os 12,10% do Rio, implicaria cerca de 940 pedidos atrasados a menos ao longo dos 25 meses — um deslocamento de composição, não uma previsão para um pacote. Supondo que pedidos atrasados tenham nota ≤2 na proporção observada de 62,39% e os pontuais em 9,27%, isso implicaria cerca de 499 avaliações de uma e duas estrelas a menos (940 × 53,12 pontos percentuais). O cenário supõe composição e propensões de nota fixas e que os pedidos reatribuídos se pareçam com os atuais atrasados do Rio. É cumulativo no período observado, não uma taxa anual nem um efeito causal.',
        ],
      },
      implications: {
        intro: [
          'A recomendação vem de onde o atraso se concentra, não do tamanho da diferença nas avaliações. O corredor é o primeiro lugar a investigar, e o Projeto 04 o restringe a um período; isso não é uma conclusão sobre culpa dos vendedores.',
        ],
        items: [
          {
            title: 'Investigar o que aconteceu no corredor São Paulo → Rio, não apenas a qualidade dos vendedores',
            body:
              'A travessia carrega dois terços dos pedidos do Rio com 14,17% de atraso, e a maior parte desse excesso cai no 4º tri de 2017 e no 1º de 2018 (Projeto 04). A pergunta para as transportadoras é por que o nonagésimo percentil é de 31 dias em um corredor cuja mediana é 12,8, e por que 379 pedidos chegam mais de duas semanas depois da promessa. Não existe identificador de transportadora, então isso exige o lado operacional, não outra consulta.',
          },
          {
            title: 'Depois recalibrar a promessa, corredor por corredor',
            body:
              'As promessas variam por corredor (17,9 dias dentro de São Paulo, 19,7 dentro do Rio, 24,6 até o Distrito Federal, 25,0 até Minas Gerais e 27,0 em São Paulo → Rio) mas não acompanham o serviço observado. Três dias a mais em São Paulo → Rio registrariam 11,60% e sete a mais, 8,37%, enquanto o pacote médio chega 10,9 dias antes. Ampliar a promessa muda a medição, não o pacote, então isso pertence ao lado da pergunta operacional, não no lugar dela.',
          },
          {
            title: 'Testar o resultado de pacote não recebido antes de agir',
            body:
              'Pedidos cancelados ou indisponíveis têm nota 1,662, praticamente empatados com pedidos que chegam 8–14 dias atrasados, 1,672, enquanto pedidos em aberto no snapshot têm 1,796. A versão anterior juntava os três em “nunca entregue” e misturava reembolso com pacote em trânsito. Até o teste ser feito, é uma observação.',
          },
          {
            title: 'Alimentar o projeto de previsão',
            body:
              'Os grupos de entrega são o alvo natural do Projeto 02. A restrição já está clara: só entram atributos conhecidos no momento da compra, e os rótulos de treino precisam ter amadurecido antes do corte de teste.',
          },
        ],
      },
      limitations: [
        'O conjunto é um recorte de setembro de 2016 a outubro de 2018, não um feed ao vivo. Setembro e outubro de 2018 são parciais. Tudo aqui é uma observação de um período, não uma tendência.',
        'As notas de avaliação são quase censitárias — 98.673 de 99.441 pedidos têm uma — mas as médias descrevem os 768 pedidos sem nota só por suposição. Comentários escritos são muito mais selecionados: só 57,57% dos pedidos atrasados e 39,07% dos pontuais têm um, e comentários de nota baixa são ainda mais selecionados. O Projeto 03 trata esse corpus selecionado explicitamente.',
        '“Valor de pagamento registrado” significa o valor bruto registrado na tabela de pagamentos. Não há custo, margem, reembolso ou devolução, então nenhuma afirmação sobre lucro é possível — apenas sobre dinheiro arrecadado.',
        'O valor de pagamento registrado inclui 1.234 pedidos depois cancelados ou marcados como indisponíveis, R$ 269.735,11, porque houve pagamento registrado. Excluí-los seria uma definição diferente e igualmente defensável.',
        'customer_unique_id é derivado e imperfeito. As descobertas de recompra são um piso, não um teto; uma pessoa que muda os dados pode aparecer duas vezes.',
        'Contagens de pedidos e de itens têm grãos diferentes. Produtos e categorias vêm de fct_order_items; dinheiro, entrega e avaliações vêm de fct_orders. Misturar os dois é o caminho mais provável para um total errado.',
        'Um corredor é um par de estados, não uma rota medida. Os estados do vendedor e do cliente são a geografia mais fina do conjunto.',
        'O conjunto não tem identificador de transportadora. A descoberta do corredor diz onde o atraso se concentra; não identifica a transportadora nem a causa.',
        'Os números de corredor cobrem 96.411 das 96.476 entregas. Pedidos com vários vendedores são comuns (1.285 pedidos contêm itens de mais de um vendedor), mas apenas 65 pedidos entregues têm vendedores em mais de um estado e por isso não têm corredor único; pedidos com vários vendedores no mesmo estado mantêm o corredor.',
        'Onde falta data de entrega, 2.965 pedidos são excluídos das estatísticas de entrega em vez de imputados, e mantidos em grupos separados quando o tema é a experiência do cliente.',
        'Este estudo é exploratório: o repositório não mostra hipótese fixada antes da análise. A descoberta do corredor veio de investigar a diferença entre estados (decisão 0006), e sua concentração em dois trimestres apareceu depois (decisão 0009). Toda descoberta é uma associação, não uma causa.',
        'Contexto externo: a literatura empírica de marketplaces relaciona desempenho logístico a avaliações — ex.: Akturk, Ketzenberg e Yıldırım (2022, https://doi.org/10.1002/joom.1204) — apenas como pano de fundo; não valida nem explica as estimativas da Olist.',
      ],
      reproduction: {
        intro:
          'O pipeline é um comando a partir de um clone limpo. O download tem revisão fixada e é verificado por tamanho exato, então uma mudança na origem quebra o build em vez de mover um número publicado.',
        commands: [
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py charts',
        ],
        note:
          'dbt build também roda 99 testes de dados. O relatório e os gráficos são versionados, então o site compila sem banco de dados.',
      },
      charts: {
        revenue: {
          title: 'Valor de pagamento registrado por mês',
          subtitle: 'Valor bruto de pagamentos; os meses de borda quase vazios ficam fora do gráfico',
          note: 'mart_revenue_monthly. Valor de pagamento registrado, não receita realizada. Excluídos: setembro de 2016 e setembro–outubro de 2018 (24 pedidos). Nenhum pedido em novembro de 2016; dezembro de 2016 tem um. As barras são meses, não uma série contínua.',
          description:
            'Gráfico de colunas do valor de pagamento registrado por mês, de outubro de 2016 a agosto de 2018. O valor sobe ao longo de 2017, atinge o pico em novembro de 2017 com R$ 1,19 mi e depois fica perto de R$ 1,0–1,16 mi em 2018.',
        },
        categories: {
          title: 'As categorias que sustentam o marketplace',
          subtitle: '12 maiores por valor dos itens; a participação é sobre todo o valor dos itens',
          note: 'mart_category_revenue. Os rótulos mostram valor dos itens, participação e preço médio do item. Frete não entra.',
          description:
            'Barras horizontais das doze categorias com mais valor dos itens, da maior para a menor. Saúde e beleza lidera com R$ 1,26 mi, seguida por relógios e presentes com R$ 1,21 mi e cama, mesa e banho com R$ 1,04 mi.',
        },
        delivery: {
          title: 'Nota média da avaliação por resultado da entrega',
          subtitle: 'Média da avaliação mais recente por pedido entregue; menor é pior',
          note: 'mart_delivery_performance. As barras mostram a nota média; o rótulo traz n e a participação de notas 2 ou menos.',
          description:
            'Barras horizontais da nota média por desfecho. Pedidos no prazo têm média 4,29 com 9,27% de notas baixas; as três faixas de atraso têm médias 2,72, 1,67 e 1,72; cancelados ou indisponíveis têm 1,66. A participação de uma e duas estrelas aparece em cada barra.',
        },
        states: {
          title: 'Atraso por estado do cliente',
          subtitle: 'Estados com ao menos 1.000 entregas; a linha tracejada é a taxa nacional',
          note: 'mart_late_delivery_by_state. Atraso significa entrega depois da data prometida. n é o número de pedidos entregues.',
          description:
            'Barras horizontais do percentual de atraso por estado, do pior para o melhor. Ceará tem 13,76%, Bahia 12,16% e Rio de Janeiro 12,10%; São Paulo tem 4,49% e aparece destacado. Cada barra traz seu número de entregas.',
        },
        lanes: {
          title: 'Atraso por rota vendedor → cliente',
          subtitle: 'As 12 piores rotas com ao menos 250 entregas, mais as rotas internas com volume',
          note: 'mart_late_delivery_by_lane. Barras azuis são rotas dentro do mesmo estado; a linha tracejada é a taxa nacional. Uma rota é um par de estados, não uma estrada.',
          description:
            'Barras horizontais do percentual de atraso por rota. São Paulo para Alagoas é a pior, com 23,92%, São Paulo para o Maranhão tem 18,98% e São Paulo para o Rio de Janeiro, 14,17% com 8.129 entregas. As seis rotas internas mostradas ficam em 4,76% ou menos.',
        },
        cohort: {
          title: 'Recompra por mês calendário',
          subtitle: 'Participação de clientes elegíveis que voltam; barras são retenção, a linha é a exposição',
          note: 'mart_cohort_retention. O deslocamento 1 significa o mês calendário seguinte, que pode ter 28–62 dias. Deslocamentos distantes usam só coortes antigas; a janela de 25 meses trunca a cauda.',
          description:
            'Barras de retenção por mês, começando em 0,48% no primeiro mês e ficando perto de 0,2%. Uma linha mostra os clientes elegíveis caindo de 96.095 no deslocamento um para 31.243 no deslocamento doze, conforme coortes mais novas saem.',
        },
        repeat: {
          title: 'Com que frequência o cliente volta',
          subtitle: 'Clientes em escala log; 5+ agrupa 5, 6, 7, 9 e 17 pedidos',
          note: 'mart_rfm. Um pedido por cliente é a maioria absoluta. As contagens são de clientes, não de pedidos.',
          description:
            'Gráfico de lollipop em escala horizontal logarítmica. 93.099 clientes fizeram um pedido (96,88%); 2.745 fizeram dois; 203 fizeram três; a cauda vai até um cliente com 17 pedidos.',
        },
        status: {
          title: 'O que o total de pagamentos inclui',
          subtitle: 'Valor de pagamento registrado por status do pedido, em escala log',
          note: 'fct_orders. Âmbar marca pedidos cancelados ou indisponíveis: houve pagamento, então eles permanecem no total. Receita realizada excluiria esses pedidos e eventuais reembolsos.',
          description:
            'Gráfico de lollipop do valor de pagamento registrado por status em escala logarítmica. Pedidos entregues somam R$ 15,42 mi; enviados R$ 177 mil; cancelados R$ 143 mil e indisponíveis R$ 126 mil, ambos destacados; os demais status são menores.',
        },
      },
    },
    'late-delivery': {
      metaTitle: 'Previsão de Risco de Atraso e Validação Temporal — Anderson Tavares',
      metaDescription:
        'Um modelo no checkout em 32.150 pedidos de uma amostra temporal: ROC AUC 0,685, lift de 1,97× no topo de 10%, inclinação de calibração 0,82 e um no-go honesto para produção.',
      kicker: 'Projeto 02 · Previsão de Risco de Atraso e Validação Temporal',
      shortTitle: 'Risco de atraso',
      title: 'Previsão de Risco de Atraso e Validação Temporal',
      deck:
        'Um classificador restrito ao que se sabe quando o pedido é feito, avaliado em uma amostra temporal. O resultado é um sinal de ranking modesto e um no-go claro para implantação.',
      heroStats: [
        { value: '32.150', label: 'pedidos na amostra temporal', note: '4,42% de atraso. Treino em 43.691 pedidos maduros com 5,61%.' },
        { value: '0,685', label: 'ROC AUC', note: 'Intervalo de bootstrap de 95%: 0,671–0,698.' },
        { value: '1,97×', label: 'lift no topo de 10%', note: 'Recall de 19,7% com precisão de 8,7%. Os 5% do topo são piores.' },
      ],
      sectionLabels: {
        question: 'A pergunta',
        why: 'Por que importa',
        data: 'Dados e escopo',
        method: 'Método',
        findings: 'O que o modelo faz',
        implications: 'O que eu faria',
        limitations: 'Limitações',
        reproduction: 'Reproduzir',
      },
      tocTitle: 'Nesta página',
      question: [
        'O Projeto 01 mediu o atraso pelo lado do pedido e encontrou uma grande diferença de nota — pedidos atrasados têm média de 2,27 estrelas contra 4,29 no prazo — com atraso concentrado no corredor São Paulo → Rio. Este projeto faz a pergunta voltada ao futuro: no momento em que o pedido é feito, é possível ordenar os pedidos pelo risco de chegar atrasado?',
        'A resposta é sim, fracamente. O ranking é melhor que uma baseline por estado do cliente e pior que uma fila pronta para produção. A parte interessante não é a AUC; é a regra de seleção que fazia uma versão anterior parecer melhor do que era.',
      ],
      why: [
        'Um score de checkout só gera valor operacional quando quatro elementos são nomeados antes: quem faz a triagem (ex.: mesa de operações ou fila de suporte ao vendedor), a capacidade diária que a equipe consegue atender, a ação concreta sobre o pedido sinalizado (escalonamento de transportadora, aviso proativo ou ajuste de prazo) e o custo de agir contra o de perder um atraso. AP, calibração e curvas top-k medem ranking e ajuste de probabilidade; sozinhas não respondem se a ação compensa.',
        'A resposta honesta muda a decisão. Um lift de 1,97× no topo de 10% não justifica uma fila de produção sem modelo de custo e piloto prospectivo. O projeto é útil porque diz isso antes de alguém construir a fila.',
      ],
      data: [
        'O alvo é is_late: a data de entrega é estritamente posterior à data prometida. Pedidos sem data de entrega observada não têm rótulo e ficam fora. Isso não é o mesmo que “nunca entregue”: os 2.965 pedidos excluídos estão majoritariamente em trânsito ou cancelados no fim do conjunto (1.107 enviados, 619 cancelados, 609 indisponíveis e status menores).',
        'O treino usa compras antes de 2018-01-01 e entregas antes de 2018-04-01. O intervalo de três meses é o ponto. Uma regra ingênua — compra antes de abril, manter só entregues — descarta todo pedido ainda em trânsito em 1º de abril. Esses pedidos em trânsito não são um subconjunto aleatório: estavam atrasados em taxa muito maior. Removê-los faz o treino parecer mais fácil que a população que ele deve prever.',
        'Depois do intervalo, o treino maduro tem 43.691 pedidos com 5,61% de atraso. O teste são compras a partir de 2018-04-01 com rótulo observado: 32.150 pedidos com 4,42% de atraso. Janeiro–março de 2018 fica apenas como descrição retrospectiva, porque sua taxa de 12,89% reflete o backlog de fevereiro/março de 2018.',
        'A unidade é o pedido: uma linha por pedido entregue com rótulo, usando apenas informação disponível no checkout.',
      ],
      method: {
        intro: [
          'O contrato de atributos é uma lista de permissão, não de bloqueio: uma coluna nova no mart falha fechada até alguém adicioná-la de propósito. Só entra informação que existe quando o pedido é feito.',
        ],
        steps: [
          'Permitido: codificação cíclica de mês (seno/cosseno) e dia da semana (seno/cosseno), hora e flag de fim de semana da compra; promise_days; estado do cliente e do vendedor, mais flag de mesmo estado; composição do pedido (categoria, contagens, valor dos itens, frete, valor do pedido, participação do frete, peso, volume, fotos, dimensões ausentes); número de pagamentos, parcelas e flags de método. Medidas ausentes permanecem ausentes (NaN) para imputação pela mediana em vez de serem forçadas para zero.',
          'Proibido: horário de aprovação, entrega à transportadora, data de entrega, duração, dias de atraso, o rótulo, nota da avaliação e status do pedido. O tempo de chegada preveria o atraso quase perfeitamente, e é por isso que incluí-lo tornaria a previsão inútil. Um teste unitário garante a exclusão.',
          'A seleção usa origem móvel em 2017-07-01, 2017-10-01 e 2018-01-01. Cada modelo é ajustado com rótulos maduros três meses antes da origem e avaliado nos três meses seguintes. A precisão média seleciona a regressão logística, 0,119 contra 0,108 do boosting.',
          'O modelo final é reajustado no treino maduro completo e avaliado uma vez na amostra de abril–agosto. Os dois modelos são reportados ali como checagem de sensibilidade, não para re-selecionar. As métricas são ROC AUC e precisão média para ranking, Brier e um resumo de calibração para probabilidades, e precisão/recall/lift em 5%, 10% e 20% de capacidade.',
        ],
      },
      findings: {
        intro: [
          'A regressão logística alcança ROC AUC 0,685 (intervalo de 95%: 0,671–0,698) e precisão média 0,082 (0,076–0,091) contra uma taxa base de 4,42%. O gradient boosting alcança AUC 0,679 e AP 0,087. A diferença pareada de bootstrap em AP é −0,0048 (−0,0122 a +0,0036); o intervalo inclui zero, então esta amostra não distingue os dois.',
        ],
        bullets: [
          'Com 10% de capacidade — 3.215 pedidos — o modelo encontra 280 atrasados: 8,7% de precisão, 19,7% de recall e 1,97× de lift. Os intervalos percentis de 95% usam 500 reamostragens bootstrap, então a resolução das caudas é limitada: 7,7–9,6% de precisão, 17,7–21,7% de recall e 1,77–2,17× de lift.',
          'A precisão sobe com a capacidade, mas o ganho achata. Com 5% de capacidade, 1.608 pedidos, a precisão é 7,7% e o recall 8,7%; com 20%, 6.430 pedidos, a precisão é 9,2% e o recall 41,8%. O topo de 5% é a fatia menos pura da curva, então o modelo não deve ser usado como uma lista curta estreita.',
          'Uma baseline por estado do cliente captura 12,2% dos atrasos com 10% de capacidade, 5,4% de precisão e 1,22× de lift. A precisão de 8,7% do modelo é melhor, mas o ganho é modesto.',
          'O nível agregado da probabilidade está próximo: previsão média de 4,26% contra 4,42% observados. Os decis não são uniformemente calibrados. As faixas intermediárias e médio-altas subestimam — o nono decil prevê 7,0% e observa 9,8% — enquanto o topo superestima, 12,3% contra 8,7%. A inclinação de calibração é 0,82, com intercepto −0,47. O score é um ranking, não uma probabilidade para um pedido individual.',
          'O sinal muda com o período. A AUC mensal vai de 0,60 a 0,79; o recall do decil superior cai para 10,4% em agosto. As origens móveis são mais fracas ainda: AUC 0,59–0,62 e precisão média 0,056–0,184 em três janelas.',
          'No artefato versionado (produzido antes da atualização de contrato com mês/dia cíclicos e valores ausentes), a importância por permutação coloca promise_days em primeiro (queda de 0,026 em AP), depois customer_state (0,017) e seller_state (0,003). Valor da cesta, frete, peso, pagamento e categoria acrescentam quase nada; os termos de mês e dia ficam perto de zero ou ligeiramente negativos. O modelo precisa ser retreinado após a atualização do contrato para atualizar esse artefato.',
          'A classe do modelo não está decidida. A regressão logística venceu a comparação com origens móveis; o boosting foi um pouco melhor na amostra final. Nenhum intervalo pareado exclui zero. Reportar um deles como “o modelo” exageraria o que esta divisão consegue decidir.',
        ],
        outro: [
          'A leitura prática é estreita. O score ordena uma fila de revisão melhor que a geografia sozinha, mas não o bastante para prometer um rendimento estável. Os 5% do topo serem menos precisos que os 10% é um aviso direto contra tratar os scores mais altos como uma lista curta precisa.',
        ],
      },
      implications: {
        intro: [
          'A recomendação é no-go para produção, com um caminho estreito para um piloto. A restrição não é o código; é a evidência.',
        ],
        items: [
          {
            title: 'Não implantar isto como fila de triagem ainda',
            body:
              'O lift é modesto, a curva de capacidade é irregular e não há modelo de custo. Um piloto prospectivo é defensável apenas se a operação conseguir medir a taxa de atraso dos pedidos revisados contra os não revisados, com capacidade e regra de decisão fixadas de antemão.',
          },
          {
            title: 'Não expor o score como probabilidade para o cliente',
            body:
              'A média está próxima, mas a inclinação é 0,82. Se uma probabilidade for necessária, recalibrar com pedidos entregues recentes e monitorar conforme o regime muda. Uma única amostra não estabelece estabilidade de calibração.',
          },
          {
            title: 'Monitorar e retreinar conforme os rótulos amadurecem',
            body:
              'Um sistema de produção retreinaria mensalmente conforme os desfechos chegam, não congelaria a janela de treino em um corte. Acompanharia a taxa de atraso, a distribuição de prazos e a mistura de estados, porque cada uma se moveu no período observado.',
          },
          {
            title: 'Manter a pergunta operacional em primeiro lugar',
            body:
              'O modelo confirma que o prazo e o par de estados vendedor–cliente carregam o sinal. Ele não diz que mudar o prazo causa um resultado melhor. A pergunta causal segue sendo a do corredor do Projeto 01, restringida pelo Projeto 04 a um período.',
          },
        ],
      },
      limitations: [
        'O sinal é modesto. AUC 0,685 e lift de 1,97× no decil superior não bastam para justificar implantação sem modelo de custo e piloto prospectivo.',
        'Há uma única amostra e um regime em movimento. A AUC mensal vai de 0,60 a 0,79 e as origens móveis de 0,59 a 0,62. Uma decisão de produção precisa de avaliação móvel mais longa.',
        'Os intervalos percentis reportados usam 500 reamostragens bootstrap, o que limita a resolução nas caudas. A reamostragem é por pedido, não por cliente; pedidos repetidos do mesmo cliente não são agrupados.',
        'Os pedidos excluídos não são uma amostra aleatória. 2.965 pedidos não têm rótulo de atraso observável; a maioria está em trânsito ou cancelada no fim do conjunto. O modelo nada diz sobre se um pedido cancelado teria atrasado.',
        'O intervalo de treino custa dados. Treinar antes de 2018-01-01 evita a seleção por velocidade de entrega, mas descarta o período com a maior taxa de atraso, janeiro–março de 2018.',
        'Sem identificador de transportadora ou armazém. O conjunto para em vendedor e estado, então a causa operacional mais plausível do atraso não está no modelo.',
        'O rótulo é a promessa, não a expectativa do cliente. Um pedido pode atrasar contra uma promessa agressiva e ainda chegar quando o cliente esperava.',
        'Pedidos com vários vendedores são distintos de pedidos com vendedores em vários estados. 1.285 pedidos contêm itens de mais de um vendedor, mas apenas 65 dos 96.476 pedidos entregues têm vendedores em mais de um estado; só esses não têm um único estado de vendedor. A imputação os mantém na avaliação, mas enfraquece a geografia nesses 65.',
        'A importância dos atributos é associacional. Embaralhar promise_days quebra sua correlação com a dificuldade do corredor, então a queda não é o efeito causal de mudar a promessa.',
        'Não há modelo de custo. O conjunto não tem custo de intervenção, valor de reembolso ou margem. A abordagem por capacidade evita inventar um; uma implantação real compararia o custo de revisar um pedido com o custo de um atraso.',
        'O estudo é exploratório e não foi pré-especificado. A divisão e a regra de treino foram revisadas após uma primeira execução, cujo lift de 2,35× vinha de uma amostra de treino selecionada pela velocidade de entrega (decisão 0007); o desenho final foi moldado nestes dados.',
        'Contexto metodológico: a avaliação temporal e as métricas sensíveis a desbalanceamento seguem referências consolidadas — Hewamalage, Bergmeir e Bandara (2023, https://doi.org/10.1007/s10618-022-00894-5) sobre armadilhas em avaliação temporal e Davis e Goadrich (2006, https://doi.org/10.1145/1143844.1143874) sobre curvas precisão–recall versus ROC — citadas como enquadramento, não como validação deste modelo.',
      ],
      reproduction: {
        intro:
          'O contrato de atributos, a divisão e os helpers de avaliação têm testes unitários, incluindo checagens de que nenhuma coluna proibida pós-compra entra na lista de atributos, de que mês e dia entram como pares cíclicos de seno/cosseno em vez de inteiros lineares, de que medidas ausentes permanecem ausentes para imputação e de que o treino para três meses antes do corte de teste. As métricas e a tabela de importância versionadas precedem essa atualização de contrato e exigem um refresh com banco via `tasks.py train`.',
        commands: [
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py train',
        ],
        note:
          'train escreve model_metrics.json, a tabela de importância por permutação e as figuras do relatório. O modelo treinado não é versionado.',
      },
      charts: {
        calibration: {
          title: 'Calibração na amostra temporal',
          subtitle: 'Previsto contra observado em dez faixas de score de 3.215 pedidos cada',
          note: 'model_metrics.json. A diagonal tracejada é calibração perfeita; a linha horizontal é a taxa observada de 4,42%. A previsão média é 4,26%. O nono decil prevê 7,0% e observa 9,8%; o topo prevê 12,3% e observa 8,7%. Inclinação 0,82, intercepto −0,47.',
          description:
            'Gráfico de dispersão do risco previsto contra o observado para regressão logística e boosting. O nono decil prevê 7,0% e observa 9,8%; o topo prevê 12,3% e observa 8,7%. A taxa base observada é 4,42%.',
        },
        capacity: {
          title: 'Precisão por capacidade de revisão',
          subtitle: 'Revisando os 5%, 10% ou 20% de maior score dos 32.150 pedidos de teste; a linha tracejada é a taxa base de 4,42%',
          note: 'model_metrics.json. Os rótulos trazem recall, lift e o número de pedidos revisados. A linha tracejada é a taxa base de 4,42%. A precisão com 5% é menor que com 10%.',
          description:
            'Barras de precisão com 5%, 10% e 20% de capacidade: 7,7%, 8,7% e 9,2%. Uma linha tracejada marca a taxa base de 4,42%. O recall sobe de 8,7% para 41,8% e o lift de 1,74× para 2,09×.',
        },
        stability: {
          title: 'Estabilidade ao longo do tempo',
          subtitle: 'Precisão média por origem móvel, e AUC mensal na amostra',
          note: 'model_metrics.json. As origens móveis treinam com rótulos maduros três meses antes e avaliam os três meses seguintes. Cada corte mostra a própria taxa de atraso da janela (3,37%, 8,69% e 12,89%) como terceira barra, em vez de uma única referência do holdout. A AUC mensal é dentro da amostra de abril–agosto.',
          description:
            'Duas abas. Origem móvel: precisão média por corte para logística e boosting, de cerca de 0,056 a 0,184, lado a lado com a taxa base da própria janela (0,034, 0,087 e 0,129) como terceira barra. Mês de teste: AUC mensal da amostra, de 0,60 em agosto a 0,79 em junho.',
        },
        importance: {
          title: 'O que o modelo está usando',
          subtitle: 'Queda na precisão média ao embaralhar um atributo bruto',
          note: 'feature_importance.csv. Embaralhar no nível bruto mantém uma categoria como um conceito. Os valores são associacionais, não efeitos causais.',
          description:
            'Barras horizontais de importância por permutação. promise_days lidera com 0,026, customer_state vem depois com 0,017, seller_state com 0,003, e os demais atributos ficam perto de zero.',
        },
      },
    },
    'voice-of-customer': {
      metaTitle: 'Modelagem de Tópicos de Reclamações e Análise Comparativa — Anderson Tavares',
      metaDescription:
        '9.139 reclamações escritas de 1–2 estrelas: as de atrasados são sobre o pacote (65,7%) e as de pedidos no prazo sobre o produto (68,9%), com a seleção declarada antes.',
      kicker: 'Projeto 03 · Modelagem de Tópicos de Reclamações e Análise Comparativa',
      shortTitle: 'Tópicos de reclamações',
      title: 'Modelagem de Tópicos de Reclamações e Análise Comparativa',
      deck:
        'Um modelo de tópicos sobre o texto em português que os clientes escreveram. Clientes de pedidos atrasados e no prazo não estão tendo a mesma conversa: um fala do pacote, o outro do produto.',
      heroStats: [
        { value: '9.139', label: 'reclamações utilizáveis', note: 'Avaliações de 1–2 estrelas em pedidos entregues, com ao menos dois tokens após normalização.' },
        { value: '29,7%', label: 'das reclamações são de atrasados', note: 'Pedidos atrasados são 6,8% das entregas. O corpus é selecionado pelo desfecho.' },
        { value: '65,7% vs 18,5%', label: 'entrega + não recebimento', note: 'Reclamações de atrasados contra pedidos no prazo. Os tópicos de produto vão no sentido oposto.' },
      ],
      sectionLabels: {
        question: 'A pergunta',
        why: 'Por que importa',
        data: 'Dados e escopo',
        method: 'Método',
        findings: 'O que as reclamações dizem',
        implications: 'O que eu faria',
        limitations: 'Limitações',
        reproduction: 'Reproduzir',
      },
      tocTitle: 'Nesta página',
      question: [
        'O Projeto 01 mediu o atraso pelo lado do pedido e encontrou uma grande diferença de nota: pedidos atrasados têm média de 2,27 estrelas contra 4,29 no prazo. Este projeto lê o outro lado: o texto em português que os clientes realmente escreveram. A pergunta é do que eles reclamam, e se isso muda quando o pacote chega atrasado.',
        'A resposta curta é que muda quase completamente. Reclamações de atrasados são sobre o pacote. Reclamações de pedidos no prazo são sobre o produto. É um resultado mais útil que um único score de sentimento porque as duas falhas têm donos diferentes.',
      ],
      why: [
        'Uma única fila de “baixa satisfação” esconde dois problemas operacionais diferentes. Um pedido atrasado que nunca chegou precisa da operação de entrega. Um pedido no prazo com a cor errada precisa de catálogo, qualidade ou embalagem. Encaminhar os dois para a mesma equipe porque ambos deram uma estrela desperdiça o sinal que está no texto.',
        'O resultado também muda como o volume de avaliações deve ser lido. Pedidos atrasados são 6,8% das entregas mas 29,7% do corpus de reclamações, porque são mais propensos a ter comentário escrito (57,57% contra 39,07%) e muito mais propensos a ter comentário de nota baixa (42,04% contra 7,22%). As notas em si são quase censitárias; o comentário escrito é que é selecionado. Uma contagem de reclamações sem denominador não é uma métrica de satisfação.',
      ],
      data: [
        'Há 99.224 linhas de avaliação, mas a maioria dos pedidos não tem comentário escrito, e os que têm são selecionados pelo desfecho. Restringindo a pedidos entregues e à avaliação mais recente por pedido, chega-se a 96.476 entregas.',
        'Pedidos no prazo: 89.941, com 35.138 comentários (39,07%) e 6.490 comentários de nota baixa (7,22%). Pedidos atrasados: 6.535, com 3.762 comentários (57,57%) e 2.747 comentários de nota baixa (42,04%).',
        'A seleção é a primeira descoberta, não uma ressalva no fim. Um pedido atrasado tem 1,47 vez mais chance de receber avaliação escrita, e uma avaliação de nota baixa tem 5,8 vezes mais chance. Pedidos atrasados são 6,8% das entregas mas 29,7% das reclamações que conseguimos ler. Toda participação abaixo é participação nas reclamações, não nos pedidos ou clientes.',
        'O corpus contém 9.237 comentários de nota baixa; 9.139 mantêm ao menos dois tokens após normalização, então 98 veredictos de uma palavra como “ruim” são descartados. Outros 3.039 comentários de nota baixa não têm texto e nunca entram.',
        'A unidade é a reclamação: a avaliação de 1–2 estrelas mais recente, com comentário escrito, de um pedido entregue, 9.139 no total.',
      ],
      method: {
        intro: [
          'O método é deliberadamente simples e fixado antes de olhar o desfecho. O rótulo de entrega é juntado depois que os tópicos são ajustados, nunca usado como entrada.',
        ],
        steps: [
          'Uma avaliação por pedido entregue: a mais recente por review_created_at e depois review_id. Juntar as 99.224 linhas diretamente adicionaria 551 linhas duplicadas em 547 pedidos e inflaria todos os denominadores.',
          'Manter avaliações de 1–2 estrelas com comentário. A nota é o sinal negativo; o modelo não precisa descobrir sentimento, só descrever do que a reclamação trata.',
          'Normalizar de forma conservadora: minúsculas, dobrar acentos para que “nao” e “não” sejam o mesmo token, remover links, dígitos e pontuação e descartar uma lista manual de palavras funcionais do português (sem nomes de vendedores). A negação fica, porque “nao recebi” e “recebi” são reclamações diferentes.',
          'Ajustar LDA com seis tópicos em unigramas e bigramas (min_df 20, max_df 0,5, random_state 0, max_iter 30). Atribuir cada reclamação ao tópico de maior peso e rotular os tópicos pelos termos do topo. Uma checagem em tempo de execução confirma que cada tópico ainda contém seu termo-âncora.',
          'Checar a estabilidade em vez de assumi-la. Refits com sementes 1–4: índice de Rand ajustado médio de 0,258 contra a semente 0 e Jaccard médio de 0,413 nos termos do topo. A partição exata não é estável; o contraste logística/produto é. Uma auditoria manual estratificada leu 30 reclamações, cinco por tópico; a amostra linha a linha não foi salva, então esses 30 julgamentos não são reproduzíveis de forma independente a partir do repositório.',
        ],
      },
      findings: {
        intro: [
          'A comparação é composicional: a participação de cada tópico nas reclamações de atrasados contra sua participação nas de pedidos no prazo. Os denominadores são 2.711 reclamações de atrasados e 6.428 de pedidos no prazo, e as diferenças são em pontos percentuais com intervalos de 95% para duas proporções.',
        ],
        bullets: [
          'Problemas de entrega são 39,8% das reclamações de atrasados contra 11,0% das de pedidos no prazo (+28,8 pp, intervalo +26,8 a +30,8). Não recebimento é 25,9% contra 7,5% (+18,4 pp). Demora é 16,2% contra 12,6% (+3,6 pp) e é reportada separadamente porque é mista.',
          'Qualidade ou “diferente do anunciado” é 26,7% das reclamações no prazo contra 5,6% das de atrasados (−21,1 pp). Pedido incompleto é 22,8% contra 4,2% (−18,6 pp), e item errado, defeito ou troca é 19,4% contra 8,3% (−11,1 pp).',
          'Agrupar os tópicos à mão deixa a separação mais nítida. Entrega e não recebimento juntos são 65,7% das reclamações de atrasados e 18,5% das de pedidos no prazo. Os três tópicos de produto são 18,1% contra 68,9%. O agrupamento é um resumo do analista, não uma saída do modelo.',
          'Todas as seis diferenças têm intervalos de 95% que excluem zero e q-valores de Benjamini–Hochberg abaixo de 0,001. A direção não depende de forçar cada reclamação em um tópico: usando a distribuição completa, entrega e não recebimento carregam 58,9% do peso das reclamações de atrasados contra 22,8% das no prazo; os tópicos de produto carregam 24,9% contra 63,1%.',
          'A alternativa com quatro tópicos não derruba a manchete. Com k=4, os tópicos de entrega/não recebimento concentram 83,3% das reclamações de atrasados e 29,3% das no prazo; os de produto/pedido, 16,7% e 70,7%. O mesmo contraste, com fronteiras mais grossas.',
          'Seis foi a escolha inicial da análise, não um ótimo de coerência estabelecido de antemão. Uma checagem posterior com a semente 0 coloca k=6 no topo da coerência UMass (−2,677), mas a média das sementes é maior em k=4 (−2,628 contra −2,739). k=4 junta produto e troca, então seis é mantido pela granularidade. É um julgamento de interpretação, não evidência de que seis seja o número verdadeiro de tópicos.',
          'Os rótulos são legíveis, mas não confiáveis no nível individual. A auditoria manual encontrou 20 de 30 claramente consistentes, 5 parcialmente consistentes e 5 dominados por outro tema. O tópico de demora foi o mais fraco: três das cinco reclamações amostradas eram principalmente sobre qualidade do produto ou item errado. É a leitura de um analista, não codificação independente, e o arquivo dos 30 casos não foi versionado (a semente 20261107 está registrada, mas os IDs dos casos não podem ser reconstruídos), então as contagens da auditoria não são reproduzíveis de forma independente. Os artefatos de tópicos versionados precedem a limpeza de acentos/stopwords e exigem um refresh com banco via `tasks.py topics`.',
          '22,7% das reclamações têm o maior peso de tópico abaixo de 0,5, 7,5% abaixo de 0,4, e 31,7% têm um segundo tópico em 0,3 ou mais. A entropia normalizada média é 0,522. Um pedido atrasado, danificado e incompleto muitas vezes tem massa em mais de um tema.',
        ],
        outro: [
          'As palavras são evidência do que cada tópico trata, não uma explicação causal. “Correios” aparece no tópico de problema de entrega, mas o conjunto não tem identificador de transportadora, então o tópico não estabelece quem causou o atraso.',
        ],
      },
      implications: {
        intro: [
          'A implicação operacional é duas filas, não uma. Reduzir o atraso removeria a maior fonte de reclamações de atrasados, mas não tocaria nas reclamações de produto e completude que dominam o grupo no prazo.',
        ],
        items: [
          {
            title: 'Separar a fila por causa, não por nota',
            body:
              'Encaminhar reclamações de pedidos atrasados para a operação de entrega, e reclamações de produto de pedidos no prazo para catálogo, qualidade e embalagem. A maior diferença nos atrasados é entrega; a maior diferença nos pedidos no prazo é qualidade do produto. Um único balde de “baixa satisfação” esconde os dois.',
          },
          {
            title: 'Reportar reclamações por pedido entregue, dentro do desfecho',
            body:
              'A taxa de avaliação muda com o desfecho: 57,6% dos pedidos atrasados têm comentário contra 39,1% dos no prazo, e 42,0% têm comentário de nota baixa contra 7,2%. Uma contagem bruta de reclamações sem esse denominador não é um KPI de satisfação.',
          },
          {
            title: 'Codificar uma amostra à mão antes do uso operacional',
            body:
              'Os seis tópicos são um resumo derivado com rótulos subjetivos. Antes do uso operacional, rode uma auditoria humana formal: sorteie uma amostra estratificada entre tópicos e desfechos, escreva um livro de códigos explícito separando “demora”, “problema de entrega” e “não recebido”, use ao menos dois codificadores às cegas e reporte a concordância entre anotadores.',
          },
          {
            title: 'Manter a fila de produto financiada',
            body:
              'Mesmo uma operação de entrega perfeita deixaria as reclamações de pedidos no prazo. 68,9% da mistura de reclamações no prazo é de produto, e esses pedidos cumpriram a promessa. Os dois problemas têm donos e correções diferentes.',
          },
        ],
      },
      limitations: [
        'Nenhuma afirmação causal. Um tópico ser mais comum entre reclamações de atrasados é uma associação entre um desfecho de entrega e o assunto da reclamação. O corpus selecionado torna até a associação descritiva de quem reclama.',
        'Nenhuma afirmação sobre todos os clientes. Comentários escritos são um subconjunto fortemente selecionado: 57,57% dos pedidos atrasados e 39,07% dos pontuais têm um, e os comentários de nota baixa são ainda mais selecionados pelo desfecho e por quem escolheu escrever. Nada aqui estima a mistura de reclamações da maioria silenciosa.',
        'Nenhuma afirmação sobre experiência positiva. Só avaliações de 1–2 estrelas são modeladas. A análise diz do que reclamaram os insatisfeitos, não o que os satisfeitos valorizaram.',
        'Tópicos são uma simplificação: seis tópicos, atribuição dura, saco de palavras, rótulos subjetivos e categorias sobrepostas. A checagem de estabilidade mostra que a partição exata não é estável, embora o agrupamento amplo seja.',
        'Uma reclamação sobre um pedido atrasado, danificado e incompleto é forçada em um tópico. 22,7% têm o maior peso abaixo de 0,5, e a entropia normalizada média é 0,522.',
        'Outros valores de k produziriam uma partição diferente, mas não necessariamente errada. k=4 preserva o contraste principal com fronteiras mais grossas.',
        'Um marketplace e um período: Olist, setembro de 2016 a outubro de 2018. O vocabulário e a operação de entrega são específicos.',
        'O rótulo é a promessa, não o scan da transportadora. is_late significa que a data de entrega é posterior à data prometida. Não há transportadora, rota ou armazém, então “problema de entrega” não pode ser atribuído a um responsável.',
        'A auditoria manual é a leitura de um analista sobre 30 reclamações, sem arquivo linha a linha versionado, então sustenta a leitura ampla do corpus mas não é reproduzível de forma independente e não estabelece precisão por reclamação.',
        'O estudo é em grande parte exploratório. A decisão 0008 fixa as regras do corpus e junta o rótulo de entrega depois do ajuste dos tópicos, mas seis tópicos foi a escolha inicial, não um ótimo definido antes, e afirmações foram corrigidas em commits posteriores. Os p-valores ajustados cobrem apenas os seis tópicos.',
        'Contexto metodológico: Hoyle et al. (2021, https://proceedings.neurips.cc/paper_files/paper/2021/hash/0f83556a305d789b1d71815e8ea4f4b0-Abstract.html) documentam por que métricas automáticas de coerência não garantem avaliação alinhada ao julgamento humano, e Li e Hitt (2008, https://doi.org/10.1287/isre.1070.0154) analisam efeitos de seleção em avaliações online. Citados como pano de fundo, não como validação deste corpus.',
      ],
      reproduction: {
        intro:
          'Um script lê os marts construídos, ajusta o modelo e escreve todas as tabelas e figuras. O modelo é determinístico dada a versão fixada do scikit-learn, a semente e o corpus fixo.',
        commands: [
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py topics',
          'uv run pytest',
        ],
        note:
          'topics escreve review_scope.json, topic_prevalence.csv, topic_groups.csv, topic_groups_k4.csv, topic_selection.csv e as figuras. Ele falha se uma atualização de biblioteca reordenar os âncoras dos tópicos, em vez de renomeá-los em silêncio.',
      },
      charts: {
        groups: {
          title: 'A mistura de reclamações dentro de cada desfecho',
          subtitle: 'Participação de reclamações de atrasados e no prazo em três temas agrupados à mão',
          note: 'topic_groups.csv. Entrega e não recebimento combinam dois tópicos; Produto combina qualidade, pedido incompleto e item errado/troca. Demora é o tema misto e não entra na logística.',
          description:
            'Barras horizontais agrupadas. Entrega e não recebimento são 65,7% das reclamações de atrasados contra 18,5% das no prazo; produto é 18,1% contra 68,9%; demora mista é 16,2% contra 12,6%. Rótulos trazem a diferença em pontos percentuais e os intervalos.',
        },
        topics: {
          title: 'Cada tópico, atrasados contra no prazo',
          subtitle: 'Participação das reclamações em cada desfecho; a linha é a diferença',
          note: 'topic_prevalence.csv. Intervalos de 95% para duas proporções; as seis diferenças excluem zero após a correção de Benjamini–Hochberg.',
          description:
            'Gráfico de halteres para seis tópicos. Problema de entrega é 39,8% dos atrasados contra 11,0% dos no prazo; não recebimento 25,9% contra 7,5%; demora 16,2% contra 12,6%; qualidade 5,6% contra 26,7%; pedido incompleto 4,2% contra 22,8%; item errado 8,3% contra 19,4%.',
        },
        coherence: {
          title: 'Por que seis tópicos',
          subtitle: 'Coerência UMass por número de tópicos, semente 0 contra a média das sementes 0–2',
          note: 'topic_selection.csv. k=6 é o maior na semente 0; a média das sementes é maior em k=4. Seis foi a escolha inicial e é mantido pela granularidade, não porque seja o ótimo de coerência.',
          description:
            'Gráfico de linhas da coerência para k=4 a 10. A linha da semente 0 tem pico em k=6 (−2,677); a média das sementes tem pico em k=4 (−2,628). As diferenças são pequenas em relação à dispersão entre sementes.',
        },
        mixed: {
          title: 'Muitas reclamações são mistas',
          subtitle: 'Quanto peso o maior tópico carrega',
          note: 'review_scope.json. Um maior peso abaixo de 0,5 significa que nenhum tema domina; a entropia normalizada média é 0,522 em escala 0–1. A atribuição dura é uma simplificação, e ela é mensurável.',
          description:
            'Barras de estatísticas: 22,7% das reclamações têm o maior peso abaixo de 0,5, 7,5% abaixo de 0,4, e 31,7% têm um segundo tópico em 0,3 ou mais. A entropia normalizada média é 0,522 em uma escala de 0 a 1.',
        },
      },
    },
    'route-or-period': {
      metaTitle: 'O atraso é da rota ou do período? — Anderson Tavares',
      metaDescription:
        'Entre os vendedores observados em cada recorte, a diferença São Paulo–Rio é 21,36 pontos em um episódio definido a posteriori e 0,67 fora dele (intervalo de 95%: −0,38 a 1,82). Outros destinos também pioraram; é uma descrição do episódio, não um teste puro de rota contra período.',
      kicker: 'Projeto 04 · O atraso é da rota ou do período?',
      shortTitle: 'Rota ou período',
      title: 'O atraso é da rota ou do período?',
      deck:
        'Os projetos 01 a 03 localizaram o atraso no corredor São Paulo→Rio. Este estudo descreve essa diferença dentro dos vendedores e entre um episódio definido a posteriori e o restante, verificando também se o episódio aparece em outros destinos.',
      heroStats: [
        { value: '+9,4 pp', label: 'diferença no mesmo vendedor, todos os trimestres', note: 'São Paulo→Rio menos São Paulo→São Paulo, 182 vendedores, intervalo de 95% de 7,9 a 11,0.' },
        { value: '+21,4 pp', label: 'dentro do 4º tri 2017 ao 1º tri 2018', note: '69 vendedores, intervalo de 18,3 a 24,3. A janela foi escolhida depois de ver a série.' },
        { value: '+0,7 pp', label: 'fora dessa janela', note: '108 vendedores, intervalo de −0,4 a 1,8. A diferença não se distingue de zero.' },
      ],
      sectionLabels: {
        question: 'A pergunta',
        why: 'Por que importa',
        data: 'Dados e escopo',
        method: 'Método',
        findings: 'O que os dados mostram',
        implications: 'O que eu faria',
        limitations: 'Limitações',
        reproduction: 'Reproduzir',
      },
      tocTitle: 'Nesta página',
      question: [
        'Os estudos anteriores dizem que o atraso se concentra em São Paulo→Rio: 14,17% das entregas atrasadas contra 4,66% em São Paulo→São Paulo. É um número agregado sobre 25 meses e sobre todos os vendedores que enviam por essas rotas.',
        'Duas histórias diferentes produzem esse número. Em uma, a rota é lenta e continua lenta. Na outra, mudam os vendedores ou o calendário. A pergunta é qual delas os dados sustentam.',
      ],
      why: [
        'Corrigir a causa errada custa dinheiro e não muda nada. Renegociar uma transportadora para uma rota permanentemente lenta e absorver uma interrupção pontual são decisões diferentes.',
        'Também testa uma conclusão minha. Uma afirmação que publiquei deve poder falhar.',
      ],
      data: [
        'A tabela é a mart_seller_route_quarter: pedidos entregues e atrasados por vendedor, estado de destino e trimestre da compra, para pedidos atendidos por um único vendedor. Pedidos com itens de vários vendedores não têm um vendedor a quem atribuir o atraso e ficam de fora.',
        'A análise usa vendedores de São Paulo, que enviam tanto para São Paulo quanto para o Rio. Nesses pedidos a diferença agregada é 14,25% contra 4,70%, próxima dos 14,17% e 4,66% do Projeto 01, que cobre todo pedido com um único estado de vendedor.',
        'Os trimestres são pela data da compra. 2016 tem poucos pedidos para dar uma taxa e fica fora do período de referência.',
      ],
      method: {
        intro: ['Duas comparações, cada uma removendo uma explicação.'],
        steps: [
          'Dentro do vendedor. Para cada vendedor de São Paulo com ao menos 10 pedidos entregues em cada estado, calcula-se a taxa de atraso no Rio menos a própria taxa em São Paulo. A média das diferenças conta um vendedor uma vez.',
          'O intervalo é um bootstrap percentil com reamostragem no nível do vendedor (2.000 sorteios), porque pedidos do mesmo vendedor não são independentes. Os vendedores são qualificados separadamente dentro e fora da janela; quem não tem ao menos 10 entregas em cada estado em um recorte sai daquele recorte.',
          'Dentro do período. Repete-se a diferença dentro do vendedor para pedidos comprados entre o 4º tri de 2017 e o 1º de 2018 e para o restante, e compara-se cada destino consigo mesmo nos dois períodos.',
          'A janela foi escolhida depois de ler a série trimestral, então a divisão é descritiva e está marcada assim em todo o texto.',
        ],
      },
      findings: {
        intro: [
          'Somando todos os trimestres, os mesmos vendedores atrasam 9,4 pontos a mais no Rio do que em São Paulo. A comparação dentro do vendedor remove diferenças estáveis entre vendedores, mas não mudanças de vendedor ao longo do tempo nem outros confundidores variáveis no tempo.',
        ],
        bullets: [
          'A diferença não é uniforme. Dentro do 4º tri 2017 ao 1º tri 2018 ela é de 21,4 pontos. Fora, é de 0,7 ponto, com intervalo de −0,4 a 1,8.',
          'Fora da janela, São Paulo→Rio atrasa 4,3% e São Paulo→São Paulo 4,0%; a diferença estimada é pequena e seu intervalo inclui zero. Isso não demonstra que a rota não tenha efeito permanente.',
          'Dentro da janela, a parcela atrasada de São Paulo→Rio foi de 25,0% no 4º tri de 2017 e 31,7% no 1º de 2018, e voltou a 5,3% no 2º de 2018.',
        ],
        outro: [
          'Outros destinos também pioraram no episódio: Minas Gerais 9,1% contra 2,7%, Rio Grande do Sul 13,0% contra 2,7%, Santa Catarina 16,2% contra 4,7%, Bahia 18,5% contra 9,4% e Paraná 8,4% contra 1,9%. O Rio foi o pior, com 28,5% contra 4,3%: o episódio foi mais amplo que um corredor.',
        ],
      },
      implications: {
        intro: ['Os dados mostram concentração excedente no corredor durante um episódio mais amplo, com o Rio como pior caso. Não identificam o que aconteceu nem separam efeitos de rota, período e vendedor×tempo.'],
        items: [
          {
            title: 'Não infira um efeito permanente da rota deste recorte',
            body: 'Fora da janela escolhida, a diferença estimada é pequena e o intervalo inclui zero, mas isso não prova ausência de um efeito permanente da rota.',
          },
          {
            title: 'Investigar o que mudou nesses dois trimestres',
            body: 'Volume de alta temporada, uma interrupção de transportadora ou um evento regional caberiam. Separá-los exige volume de encomendas, identidade da transportadora e um registro de incidentes, que este conjunto não traz.',
          },
          {
            title: 'Monitorar por rota e por trimestre',
            body: 'Uma taxa de atraso agregada escondeu um episódio por 25 meses. Uma taxa por rota e por trimestre o teria mostrado enquanto acontecia.',
          },
        ],
      },
      limitations: [
        'A janela do episódio foi escolhida depois de ver os dados, então a divisão dentro e fora dela é descritiva, não um teste de hipótese definida antes.',
        'Só pedidos de um único vendedor entram, e cada vendedor precisa de ao menos 10 pedidos entregues em cada estado. 69 vendedores qualificam dentro da janela e 108 fora, entre 182 no total; vendedores que não aparecem nos dois recortes ficam de fora da comparação entre períodos, portanto não é um painel pareado de um conjunto fixo de vendedores.',
        'A comparação dentro do vendedor remove diferenças estáveis entre vendedores, mas não mudanças de vendedor×período, mix de produtos, preço, frete ou prazo prometido. Outros destinos também sobem no episódio.',
        'Os dados não trazem transportadora, volume de encomendas nem registro de eventos. Localizam o episódio e não o explicam.',
        'A comparação é de vendedores de São Paulo enviando para o Rio e para São Paulo. Não diz nada sobre outras origens.',
        'O resultado é uma descrição exploratória de um episódio definido a posteriori e de um corredor, não uma decomposição pura entre rota e período nem evidência de ausência de variação entre vendedores. Atribuir uma causa ou evento externo a esses dois trimestres exige uma fonte independente e um desenho de pesquisa separado.',
      ],
      reproduction: {
        intro:
          'Um script lê a mart testada e escreve um relatório pequeno com todos os números desta página. É determinístico dado o seed.',
        commands: [
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
          'uv run python tasks.py dbt-build',
          'uv run python tasks.py route',
          'uv run pytest',
        ],
        note:
          'route escreve projects/04-route-or-period/reports/route_vs_period.json. Só agregados são escritos; nenhum identificador de pedido ou vendedor sai do banco.',
      },
      charts: {
        quarterly: {
          title: 'São Paulo→Rio atrasou em dois trimestres, não nos demais',
          subtitle: 'Parcela dos pedidos entregues que chegou atrasada, por trimestre da compra, para vendedores de São Paulo',
          note: 'mart_seller_route_quarter. 2016 foi omitido por ter poucos pedidos. A faixa sombreada é o episódio, escolhido depois de ler a série.',
          description:
            'Gráfico de linhas por trimestre da compra, de 2017 T1 a 2018 T3. São Paulo→Rio fica entre 3,3% e 5,3% em todos os trimestres, exceto 2017 T4 com 25,0% e 2018 T1 com 31,7%. São Paulo→São Paulo fica entre 2,3% e 7,6%.',
        },
        gap: {
          title: 'A diferença dentro do vendedor é maior no episódio',
          subtitle: 'Diferença por vendedor na taxa de atraso, São Paulo→Rio menos São Paulo→São Paulo, com intervalo de 95%',
          note: 'Bootstrap sobre vendedores, 2.000 sorteios. Cada vendedor conta uma vez. A divisão pelo episódio é post hoc.',
          description:
            'Gráfico de ponto e barra de erro. Todos os trimestres: mais 9,4 pontos, intervalo de 7,9 a 11,0. Dentro do episódio: mais 21,4, intervalo de 18,3 a 24,3. Fora do episódio: mais 0,7, intervalo de menos 0,4 a 1,8.',
        },
        destinations: {
          title: 'Outros destinos atrasaram nos mesmos trimestres, o Rio mais',
          subtitle: 'Parcela atrasada dentro do episódio contra os outros trimestres, vendedores de São Paulo',
          note: 'mart_seller_route_quarter. Os trimestres de referência começam em 2017 T1.',
          description:
            'Gráfico de barras agrupadas para sete destinos. O Rio sobe de 4,3% para 28,5%, a Bahia de 9,4% para 18,5%, Santa Catarina de 4,7% para 16,2%, o Rio Grande do Sul de 2,7% para 13,0%, Minas Gerais de 2,7% para 9,1%, o Paraná de 1,9% para 8,4% e São Paulo de 4,0% para 5,9%.',
        },
      },
    },
    'focus-vs-naive': {
      metaTitle: 'O Focus supera uma regra ingênua? — Anderson Tavares',
      metaDescription:
        'Placar pré-especificado da mediana da pesquisa Focus, compilada pelo Banco Central do Brasil, contra duas referências ingênuas, de 2002 a 2025. O Focus erra menos, mas nenhuma célula do resultado principal resiste à correção de Holm; uma sensibilidade pré-especificada cruza em 0,049.',
      kicker: 'Projeto 05 · O Focus supera uma regra ingênua?',
      shortTitle: 'Focus vs. ingênuo',
      title: 'O Focus supera uma regra ingênua?',
      deck:
        'O Banco Central do Brasil publica a pesquisa Focus, uma mediana das previsões de analistas de mercado para a inflação anual. Este estudo avalia essa mediana, ano a ano, contra duas regras que não precisam de pesquisa. As regras de avaliação foram fixadas no repositório antes de qualquer erro ser calculado.',
      heroStats: [
        { value: '24', label: 'anos-calendário avaliados', note: 'IPCA de 2002 a 2025, composto a partir da série mensal. 2000 e 2001 são uma análise de sensibilidade.' },
        { value: '4', label: 'origens por ano', note: 'A mediana do Focus na primeira pesquisa em ou após 15 de janeiro, abril, julho e outubro.' },
        { value: '8 células', label: 'testes, Holm a 0,05', note: 'Diebold-Mariano com correção para amostra pequena, por origem e referência: 8 células, mas 7 testes distintos, porque as duas referências de janeiro coincidem. Nenhum rejeita no resultado principal; uma sensibilidade cruza em 0,049.' },
      ],
      sectionLabels: {
        question: 'A pergunta',
        why: 'Por que importa',
        data: 'Dados e escopo',
        method: 'Método',
        findings: 'O que os dados mostram',
        implications: 'O que a resposta significaria',
        limitations: 'Limitações',
        reproduction: 'Reproduzir',
      },
      tocTitle: 'Nesta página',
      question: [
        'A mediana da pesquisa Focus para a inflação do ano-calendário prevê melhor do que uma regra que não precisa de pesquisa?',
        'As duas regras são o IPCA dos últimos 12 meses publicado e o IPCA do ano-calendário anterior. Cada uma usa apenas informação pública na data da previsão.',
      ],
      why: [
        'Uma pesquisa que não supera uma regra ingênua acrescenta custo sem acrescentar precisão. Uma que supera, com a mesma informação, faz uma afirmação que pode ser verificada.',
        'É também o primeiro estudo deste site que testa uma previsão publicada, em vez de resultados de clientes. A resposta pode muito bem ser nenhuma diferença, e esta página foi escrita para que essa resposta conte.',
      ],
      data: [
        'Alvo: IPCA do ano-calendário, composto a partir da série mensal (Banco Central, SGS 433), de 2002 a 2025. São 24 alvos anuais — a unidade efetiva de informação. Pesquisas vizinhas para o mesmo ano são quase duplicatas e inflariam a amostra sem acrescentar alvos independentes.',
        'Previsão: a mediana da pesquisa Focus, compilada pelo Banco Central, para o IPCA de cada ano-alvo, em quatro origens trimestrais fixas: a primeira data de pesquisa em ou após 15 de janeiro, abril, julho e outubro. Uma data por trimestre captura a evolução do conjunto de informações ao longo do ano (12, 9, 6 e 3 meses restantes).',
        'Referências: duas regras sem pesquisa que usam apenas divulgações públicas do IBGE anteriores à origem — o último IPCA de 12 meses (captura a inércia recente) e o IPCA do ano-calendário anterior (persistência simples). Com quatro origens, formam a família pré-especificada de 8 células (4 × 2); as duas células de janeiro são idênticas por construção, então a família contém sete testes distintos, não oito independentes.',
        'O resultado principal começa em 2002. O painel da pesquisa era novo antes disso, e o início em 2002 vem de uma nota exploratória anterior; o relatório declara isso em vez de apresentá-lo como fixado de antemão. Como contexto institucional e de previsão sobre a pesquisa Focus (não como prova do nosso resultado), ver Gaglianone et al. (2017, https://www.bcb.gov.br/pec/wps/ingl/wps436.pdf).',
      ],
      method: {
        intro: [
          'Cada regra abaixo foi escrita no repositório antes de qualquer erro ser calculado — uma pré-especificação interna registrada no git, não um registro externo. A especificação completa é a decisão 0010.',
        ],
        steps: [
          'Métricas por origem: RMSE, MAE, RMSE relativo (Focus dividido pela referência) e erro médio (previsto menos realizado).',
          'Teste: Diebold-Mariano (1995, https://users.ssc.wisc.edu/~behansen/718/DieboldMariano1995.pdf) sobre as diferenças de erro quadrático d_t = e_Focus² − e_bench², com a correção para amostra pequena de Harvey-Leybourne-Newbold (1997, https://doi.org/10.1016/S0169-2070(96)00719-4). O teste supõe diferencial de perda estacionário. Embora os alvos anuais não se sobreponham (h = 1), choques persistentes podem gerar autocorrelação; por isso a variância usa estimador HAC de Bartlett com floor(n^(1/3)) = 2 defasagens em n = 24. Um teste por origem e referência: oito células no total; como as duas referências de janeiro coincidem, sete são distintas. Holm é aplicado à família pré-especificada de oito células.',
          'Regra de decisão: o Focus é melhor somente se seu RMSE relativo for menor que 1 e o teste corrigido por Holm (família pré-especificada de oito células, nível 0,05) rejeitar. Caso contrário, o relatório diz sem evidência de diferença. Diz que o Focus é pior somente se essa for a direção significativa.',
          'Sensibilidades fixadas de antemão: sem 2015 e 2021, os dois grandes choques inflacionários; 2000 a 2025; baseCalculo = 1; e datas de divulgação aproximadas em todos os anos.',
        ],
      },
      findings: {
        intro: [
          'O Focus tem o menor RMSE em todas as origens contra as duas referências. O RMSE relativo vai de 0,96 na origem de janeiro a 0,48 em outubro contra o IPCA do ano anterior. A diferença de erro aumenta ao longo do ano, o que é esperado quando as pesquisas mais tardias sabem mais.',
          'Nenhuma das oito células do resultado principal rejeita depois da correção de Holm (sete testes distintos; as duas linhas de janeiro coincidem). O mais forte é outubro contra o ano anterior: p bruto de 0,010 e 0,083 corrigido. Pela regra fixada de antemão, o veredito principal é sem evidência de diferença.',
        ],
        bullets: [
          'A amostra efetiva tem 24 alvos anuais, com possível dependência serial entre ciclos inflacionários. Isso produz baixo poder estatístico, por isso a magnitude do efeito e a incerteza importam mais que o p-valor isolado: um ganho pontual grande (RMSE relativo de 0,48 a 0,96) ainda pode não se separar do acaso.',
          'Sem 2015 e 2021, os dois grandes choques inflacionários, uma das oito células dessa sensibilidade pré-especificada passa da linha: outubro contra o ano anterior, Holm 0,049. Está reportado como sensibilidade, não como resultado principal; foi definido pela regra, não depois, mas é uma de 40 células no resultado principal e nas quatro sensibilidades.',
          'Na origem de janeiro as duas referências são o mesmo número por construção: o último IPCA de 12 meses publicado é o de dezembro, que é o ano-calendário anterior. As duas linhas de janeiro são, portanto, idênticas.',
          'O Focus tem viés para baixo em todas as origens no resultado principal: o erro médio vai de -0,46 a -0,85 ponto percentual. É um fato descritivo, não um teste, e poucos anos o puxam: 2002, 2015 e 2021 são subprevisões grandes.',
        ],
        outro: [
          'Em resumo: o Focus chega mais perto, e os dados ainda não separam isso do acaso com esta amostra.',
        ],
      },
      implications: {
        intro: [
          'O que cada resposta autoriza foi decidido antes de a resposta existir, para que a leitura não seja escolhida depois.',
        ],
        items: [
          {
            title: 'Se o Focus não for melhor',
            body: 'A pesquisa não acrescenta precisão mensurável sobre uma regra ingênua para estes horizontes. É uma afirmação só sobre precisão de previsão.',
          },
          {
            title: 'Se o Focus for melhor',
            body: 'O ganho está na previsão do ano-calendário contra estas duas referências. Não mostra que a previsão é não viesada, racional ou eficiente.',
          },
          {
            title: 'De qualquer modo',
            body: 'O Focus não é independente da política monetária. Suas expectativas alimentam as decisões do Banco Central, então superar uma regra ingênua não diz nada sobre se essas decisões estavam certas.',
          },
        ],
      },
      limitations: [
        'Baixo poder e dependência serial. São 24 alvos anuais e quatro origens, formando oito células de teste (sete distintas, porque as duas referências de janeiro coincidem) com correção de Holm. Choques inflacionários persistentes podem correlacionar anos consecutivos, então a variância HAC (2 defasagens) é cautela conservadora, não cura para uma série curta. Um resultado de nenhuma diferença é provável e legítimo, e é publicado como tal.',
        'O início em 2002 é herdado de uma nota exploratória, não de uma hipótese fixada de antemão. O resultado principal diz isso, e 2000 a 2025 é reportado como sensibilidade.',
        'O resultado principal usa baseCalculo = 0. O serviço não documenta o que este campo significa, então essa escolha não está verificada. baseCalculo = 1 é reportado ao lado.',
        'As datas de divulgação anteriores a 2017 são aproximadas como o dia 10 do mês seguinte. Um erro ali pode deslocar uma referência em no máximo uma observação. A quarta sensibilidade pré-especificada, que aproxima datas de divulgação em todos os anos, reporta as mesmas oito células ao lado das outras sensibilidades.',
        'O Focus não é independente da política monetária. Suas expectativas alimentam as decisões do Banco Central, então superar uma regra ingênua não diz nada sobre racionalidade ou eficiência.',
        'O teste de Holm é conservador com poucas observações, o que torna mais difícil declarar uma diferença real.',
        'Fora do escopo desta versão: alvos mensais e as expectativas de Selic e câmbio.',
      ],
      reproduction: {
        intro:
          'Carregue os dados do Banco Central, construa o mart, exporte no contrato de entrada do script de avaliação e rode-o.',
        commands: [
          'uv run python tasks.py focus',
          'uv run python tasks.py dbt-build',
          'uv run python projects/05-focus-vs-naive/scripts/export_input.py focus_input.json',
          'uv run python projects/05-focus-vs-naive/scripts/score.py focus_input.json',
          'uv run python tasks.py web-export',
        ],
        note:
          'export_input.py lê o mart testado no contrato de entrada; as colunas estão documentadas no módulo focus_score. O placar está versionado em projects/05-focus-vs-naive/reports/focus_scorecard.json. Os dados do Banco Central são abertos (ODbL) e não são versionados.',
      },
      charts: {
        scorecard: {
          title: 'O Focus contra duas referências ingênuas, por origem',
          subtitle:
            'Raiz do erro quadrático médio em pontos percentuais, e RMSE relativo. Abaixo de 1 significa que o Focus foi mais preciso que a referência.',
          note: 'Resultado principal: 24 alvos, 2002 a 2025, baseCalculo 0. O veredito é corrigido por Holm nas oito células pré-especificadas (sete testes distintos; as duas linhas de janeiro coincidem) e o p mostrado é o corrigido.',
          description:
            'Tabela com uma linha por origem: RMSE do Focus, os dois RMSE das referências, RMSE relativo contra cada referência e o veredito corrigido por Holm com o seu p. O RMSE relativo é menor que 1 em todas as linhas, e todo veredito é sem evidência de diferença.',
        },
        sensitivities: {
          title: 'Sensibilidades fixadas de antemão',
          subtitle: 'A mesma família de oito células sob quatro escolhas alternativas. Ficam ao lado do resultado principal e não o substituem.',
          note: 'Uma das 32 células nos quatro cenários passa da linha de Holm (sem 2015–2021, outubro contra o ano anterior, Holm 0,049); nenhuma célula do resultado principal passa.',
          description:
            'Tabela com uma linha por cenário: número de alvos, faixa do RMSE relativo, quantos das oito células o Focus é melhor, e o menor p de Holm com a sua origem e referência.',
        },
        errors: {
          title: 'Erro de previsão por ano-alvo, um painel por origem',
          subtitle: 'IPCA previsto menos realizado, em pontos percentuais. Um ponto acima de zero é uma superprevisão.',
          note: 'Amostra principal, baseCalculo 0. Zero é a linha de referência.',
          description:
            'Quatro gráficos de barras pequenos do erro de previsão por ano-alvo, de 2002 a 2025, um por origem, na mesma escala e com linha de referência em zero. Os maiores erros são as subprevisões de 2002, 2015 e 2021, sobretudo na origem de janeiro.',
        },
      },
    },
    'cvm-leverage': {
      metaTitle: 'A alavancagem previu a queda da cobertura de juros? — Anderson Tavares',
      metaDescription:
        'Teste pré-especificado com demonstrações da CVM de 235 empresas listadas não financeiras. Entre 2020 e 2025 a variação mediana da cobertura de juros aponta para o outro lado nas muito alavancadas, mas o intervalo de 95% inclui zero e os dados não mostram evidência de diferença.',
      kicker: 'Projeto 06 · A alavancagem previu a queda da cobertura de juros?',
      shortTitle: 'Alavancagem e cobertura',
      title: 'A alavancagem previu a queda da cobertura de juros?',
      deck:
        'As empresas listadas no Brasil entregam demonstrações anuais ao regulador do mercado de capitais, a CVM. Este estudo pergunta se a cobertura de juros caiu mais entre os exercícios de 2020 e 2025 nas empresas muito alavancadas em 2020. Os grupos, o teste e a regra de decisão foram fixados antes de qualquer cobertura ser calculada.',
      heroStats: [
        { value: '235', label: 'empresas no painel', note: 'Não financeiras, com demonstração consolidada em 2020 e 2025 e cobertura definida nos dois anos. 139 de 374 saem do painel: 127 não têm demonstração em um dos anos e 12 têm nos dois sem cobertura definida em ambos; a tabela de atrito mostra os quatro estágios por grupo de alavancagem inicial.' },
        { value: '+0,44', label: 'alto menos baixo, variação mediana', note: 'A variação mediana do grupo de alta alavancagem aponta para o outro lado, o oposto da hipótese. Intervalo bootstrap de 95% de -0,63 a 1,46 inclui zero.' },
        { value: '0,106', label: 'p de permutação', note: 'Acima de 0,05 e com o intervalo incluindo zero: pela regra fixada antes, sem evidência de diferença.' },
      ],
      sectionLabels: {
        question: 'A pergunta',
        why: 'Por que importa',
        data: 'Dados e escopo',
        method: 'Método',
        findings: 'O que os dados mostram',
        implications: 'O que a resposta significaria',
        limitations: 'Limitações',
        reproduction: 'Reproduzir',
      },
      tocTitle: 'Nesta página',
      question: [
        'Entre as empresas listadas não financeiras, a cobertura de juros caiu mais entre os exercícios de 2020 e 2025 nas empresas muito alavancadas em 2020 do que nas pouco alavancadas?',
        'A cobertura de juros é o EBIT dividido pelas despesas financeiras. A alavancagem é a dívida bruta dividida pelo ativo total, medida em 2020. Alta é o tercil superior da alavancagem e baixa é o tercil inferior.',
      ],
      why: [
        'Os juros subiram ao longo do período, então o esperado é que o serviço da dívida pesasse mais nas empresas mais endividadas. É uma afirmação que as demonstrações permitem checar.',
        'A resposta pode muito bem ser nenhuma diferença, e esta página foi escrita para que essa resposta valha. É o segundo estudo aqui sobre dados econômicos brasileiros e o primeiro sobre demonstrações de empresas.',
      ],
      data: [
        'Fonte: as demonstrações financeiras anuais (DFP) e o cadastro de companhias que a CVM publica como dados abertos (ODbL, https://dados.cvm.gov.br/dataset/cia_aberta-doc-dfp). Os arquivos são baixados sob demanda e não são versionados neste repositório.',
        'População: empresas não financeiras com demonstração consolidada nos exercícios de 2020 e 2025. Bancos, seguradoras, corretoras e outros intermediários financeiros ficam de fora, assim como toda holding, pelo setor do cadastro.',
        'Medidas: o EBIT é a conta DFP 3.05 (resultado antes do resultado financeiro e dos tributos) e as despesas financeiras são o negativo da conta 3.06.02. A conta 3.06.02 é mais ampla que juros puros — pode incluir câmbio, derivativos, tarifas e atualizações monetárias —, então esta razão é uma aproximação contábil, não cobertura pura do serviço da dívida. Como contexto da métrica em outra população (empresas não financeiras dos EUA, não como evidência para o Brasil), ver Federal Reserve (2020, https://www.federalreserve.gov/econres/notes/feds-notes/interest-coverage-ratios-assessing-vulnerabilities-in-nonfinancial-corporate-credit-20201203.html). Só a versão mais alta de uma demonstração reapresentada é usada.',
        'Atrito: 374 empresas não financeiras têm demonstração, 247 têm nos dois anos e 235 também têm cobertura definida nos dois. 139 de 374 saem do painel: 127 não têm demonstração em um dos dois anos e 12 têm nos dois sem cobertura definida em ambos. Por grupo de alavancagem inicial, as 374 se dividem em 107 baixa, 94 média, 96 alta e 77 sem alavancagem inicial definida; os quatro estágios de atrito por grupo estão no gráfico abaixo. É um limite de sobrevivência.',
      ],
      method: {
        intro: [
          'Cada regra abaixo foi escrita antes de qualquer cobertura ser calculada. A especificação completa é a decisão 0011 do repositório.',
        ],
        steps: [
          'Desfecho: a variação da cobertura por empresa, exercício de 2025 menos 2020. A estatística do teste é a diferença na variação mediana, grupo alto menos grupo baixo. Usam-se medianas porque a cobertura é assimétrica e pode ser negativa.',
          'Regra de decisão: o grupo alto piorou mais só se sua variação mediana for menor, o intervalo bootstrap de 95% da diferença (2000 sorteios, semente 11) excluir zero e o p de permutação (5000 sorteios, semente 11) for menor que 0,05. Caso contrário, o relatório diz sem evidência de diferença.',
          'Placebo: o mesmo teste numa divisão sem relação com alavancagem, nome da empresa A–M contra N–Z. O placebo cobre 234 das 235 empresas do painel (160 A–M contra 74 N–Z); 2W ECOBANK S.A. fica fora porque o nome começa com um dígito, não com letra A–Z. Se o placebo também rejeitasse, o resultado não seria apresentado como significativo.',
          'Sensibilidades fixadas antes: quartis em vez de tercis, ano final 2023 em vez de 2025, demonstrações individuais em vez de consolidadas e uma versão estratificada pela cobertura inicial.',
        ],
      },
      findings: {
        intro: [
          'No resultado principal, a variação mediana da cobertura foi de -0,09 no grupo de alta alavancagem (78 empresas) e de -0,53 no de baixa (79). A diferença, alto menos baixo, é de +0,44, apontando no sentido oposto ao da hipótese; o intervalo abaixo inclui zero, então o veredito é sem evidência de diferença.',
          'O intervalo bootstrap de 95% vai de -0,63 a 1,46 e o p de permutação é 0,106. Pela regra fixada antes, o veredito é sem evidência de diferença. O placebo, nome da empresa A–M (160) contra N–Z (74), também não é significativo (p 0,196); a única empresa excluída, 2W ECOBANK S.A., tem nome começando por dígito.',
        ],
        bullets: [
          'Os sinais são mistos entre as especificações. Três das cinco diferenças são positivas (principal +0,44, quartis +0,81, ano final 2023 +0,27) e duas são negativas (demonstrações individuais -0,03, estratificado pela cobertura inicial -0,37). Nenhuma especificação sustenta a hipótese, e nenhuma a contradiz com confiança.',
          'Com quartis o p de permutação é 0,018, mas o intervalo, de -0,77 a 1,79, inclui zero. A regra exige os dois, então o veredito continua sem evidência de diferença. É um de cinco testes e é apresentado como tal.',
          'Com demonstrações individuais o painel sobe para 363 empresas e a diferença é -0,03 (p 0,948). A estratificação pela cobertura inicial dá -0,37 (intervalo de -1,61 a 0,62, p 0,516), com quatro estratos; suas medianas de grupo reportadas são médias ponderadas dentro dos estratos, de modo que a diferença reconcilia com a estimativa estratificada. Os tamanhos do placebo são 160 A–M e 74 N–Z (234 de 235; 2W ECOBANK S.A. excluída por nome iniciado por dígito).',
          'A amostra é pequena e a razão é ruidosa. Os intervalos são largos o bastante para caber tanto uma diferença clara em qualquer direção quanto nenhuma.',
        ],
        outro: [
          'Em resumo: os dados não mostram que a alavancagem previu uma queda maior da cobertura, e a estimativa pontual aponta para o outro lado. Não descartam um efeito real de qualquer sinal.',
        ],
      },
      implications: {
        intro: [
          'O que cada resposta autorizaria foi decidido antes de a resposta existir, então a leitura não é escolhida depois.',
        ],
        items: [
          {
            title: 'Se o grupo alto tivesse caído mais',
            body: 'Seria uma associação entre a alavancagem de 2020 e a variação da cobertura, não um efeito medido dos juros.',
          },
          {
            title: 'Do jeito que saiu',
            body: 'Sem evidência de diferença. O estudo não mostra que a alavancagem foi inofensiva nem que protegeu. A estimativa pontual positiva não é um achado.',
          },
          {
            title: 'De qualquer forma',
            body: 'Dois pontos extremos (2020 e 2025) formam uma comparação descritiva, não identificação causal de um efeito do ciclo da Selic. Identificar esse efeito exigiria um painel empresa-ano, uma medida comparável de custo financeiro e exposição pré-ciclo, além de tratar exclusões setoriais e atrito anual.',
          },
        ],
      },
      limitations: [
        'Sobrevivência. 139 de 374 empresas não financeiras com demonstração saem do painel: 127 não têm demonstração em um dos dois anos e 12 têm nos dois sem cobertura definida em ambos. Empresas que saíram da bolsa, se reestruturaram ou deixaram de entregar não estão no painel. Se a ausência variar com a alavancagem, o painel sobrevivente pode ser enviesado em qualquer direção; as contagens de atrito mostram o tamanho e não conseguem repará-lo.',
        'Comparação descritiva entre dois extremos, não desenho causal de ciclo de juros. O exercício de 2020 é um ano de choque, então a variação até 2025 mistura recuperação de 2020 com outros fatores. A identificação causal de um efeito do ciclo da Selic exigiria painel empresa-ano, medida comparável de custo de financiamento e exposição pré-ciclo, além de tratar exclusões setoriais e atrito anual.',
        'Não é causal. A alavancagem se correlaciona com o setor e o tipo de ativo, e uma empresa com cobertura baixa em 2020 tem mais espaço para se mover.',
        'A exclusão de setores foi feita à mão a partir do cadastro. Usa o setor atual, não o da época, e cobre também todo setor que começa com Emp. Adm. Part. Empresas sem setor no cadastro não estão no painel.',
        'A cobertura é uma aproximação contábil grosseira. A conta DFP 3.06.02 capta despesas financeiras totais em vez de apenas juros, é muito assimétrica, pode ser negativa e depende das escolhas de classificação.',
        'Duas observações por empresa, não uma trajetória. Os anos 2020 e 2025 foram escolhidos por mim antes de os números serem calculados, não pelos dados.',
        'Os grupos têm 78 e 79 empresas. As 78 empresas do tercil do meio são apresentadas, mas não entram no teste.',
      ],
      reproduction: {
        intro:
          'Baixe e carregue os dados da CVM, construa a tabela, exporte a tabela ano-empresa e rode a análise.',
        commands: [
          'uv run python tasks.py cvm',
          'uv run python tasks.py dbt-build',
          'uv run python projects/06-cvm-leverage/scripts/analyse.py INPUT.csv',
          'uv run python tasks.py web-export',
        ],
        note:
          'As colunas de entrada estão documentadas no módulo cvm_leverage.estimate. O relatório está versionado em projects/06-cvm-leverage/reports/cvm_leverage.json. Os dados da CVM são abertos (ODbL), exigem atribuição e não são versionados.',
      },
      charts: {
        results: {
          title: 'Variação da cobertura de juros, alavancagem alta contra baixa',
          subtitle: 'Variação mediana da cobertura por empresa, exercício de 2025 menos 2020, nos grupos do resultado principal.',
          note: 'Tercis da alavancagem de 2020 dentro do painel de 235 empresas. O intervalo da diferença é um bootstrap percentil de 95% e o p é um teste de permutação bilateral.',
          description:
            'Tabela com uma linha por grupo. O grupo de alta alavancagem tem 78 empresas e variação mediana de -0,09. O de baixa alavancagem tem 79 empresas e variação mediana de -0,53. A diferença, alto menos baixo, é de +0,44, com intervalo de -0,63 a 1,46 e p de 0,106. O tercil do meio, 78 empresas, não entra no teste.',
        },
        differences: {
          title: 'A diferença, alto menos baixo, em cada especificação',
          subtitle: 'Variação mediana da cobertura, com seu intervalo de 95%. A linha em zero é nenhuma diferença; à direita dela o grupo alto caiu menos.',
          note: 'O resultado principal, as quatro sensibilidades fixadas antes e o placebo. Os intervalos são bootstrap percentil. Nenhuma especificação tem intervalo que exclua zero.',
          description:
            'Gráfico de pontos e intervalos com uma linha por especificação e uma linha em zero. A diferença principal é +0,44, quartis +0,81, ano final 2023 +0,27, demonstrações individuais -0,03, estratificado pela cobertura inicial -0,37 e o placebo +0,30. Todos os intervalos incluem zero.',
        },
        sensitivities: {
          title: 'Sensibilidades e placebo',
          subtitle: 'Fixados na decisão 0011 antes de qualquer cobertura ser calculada. Ficam ao lado do resultado principal e não o substituem.',
          note: 'Os quartis têm p 0,018, mas o intervalo inclui zero, então a regra dá sem evidência de diferença. Na linha do placebo a coluna de empresas mostra os tamanhos dos grupos A–M e N–Z (160 e 74, 234 de 235 empresas; 2W ECOBANK S.A. fica fora porque o nome começa com dígito). A tabela principal abaixo também mostra o atrito por grupo de alavancagem inicial nos quatro estágios.',
          description:
            'Tabela com uma linha por cenário: número de empresas, diferença alto menos baixo, intervalo de 95%, p de permutação e veredito. Todo veredito é sem evidência de diferença, e o placebo não é significativo. Uma tabela separada mostra o atrito por grupo de alavancagem inicial nos quatro estágios.',
        },
      },
    },
    'pipeline-reliability': {
      metaTitle: 'Confiabilidade e Reprodutibilidade do Pipeline — Anderson Tavares',
      metaDescription:
        'Estudo de caso pré-especificado em CI no ubuntu-24.04 sem cache: 10/10 reconstruções do pipeline de verificação em amostra sintética (mediana 31,1 s, 1 SHA-256) e 15/15 detecções e recuperações em três cenários controlados de falha.',
      kicker: 'Projeto 07 · Confiabilidade e Reprodutibilidade do Pipeline',
      shortTitle: 'Confiabilidade do pipeline',
      title: 'Confiabilidade e Reprodutibilidade do Pipeline',
      deck:
        'Um estudo de caso descritivo pré-especificado sobre o pipeline de verificação deste repositório em runners limpos ubuntu-24.04 do GitHub Actions. Dez reconstruções do pipeline de verificação em amostra sintética e quinze simulações controladas de falha em amostras sintéticas — com intervalos exatos largos e todas as limitações declaradas de início.',
      heroStats: [
        {
          value: '10/10',
          label: 'reconstruções do pipeline de verificação em amostra sintética',
          note: 'IC 95% exato de Clopper–Pearson: 69,2%–100%. Todas as 10 execuções produziram 1 impressão digital SHA-256 única (9ee0c0353787...).',
        },
        {
          value: '31,1 s',
          label: 'tempo mediano de reconstrução',
          note: 'Mediana de 31,07 s, IIQ 12,9 s (28,3–41,2 s), faixa 27,5–43,8 s com caches desativados.',
        },
        {
          value: '15/15',
          label: 'falhas detectadas e recuperadas',
          note: '5/5 em cada cenário S1, S2 e S3 (IC 95% exato: 47,8%–100% por cenário). Efeito teto em simulações determinísticas.',
        },
      ],
      sectionLabels: {
        question: 'A pergunta',
        why: 'Por que importa',
        data: 'Dados e escopo',
        method: 'Método',
        findings: 'O que as execuções mostram',
        implications: 'O que isto sustenta',
        limitations: 'Limitações',
        reproduction: 'Reproduzir',
      },
      tocTitle: 'Nesta página',
      question: [
        'RQ1 — Reprodutibilidade: A partir de um runner novo ubuntu-24.04 em um commit fixado e com caches desativados, uma reconstrução do pipeline de verificação em amostra sintética termina com sucesso, qual é a distribuição do tempo de reconstrução e execuções repetidas produzem exatamente a mesma impressão digital determinística dos artefatos?',
        'RQ2 — Confiabilidade: Sob três falhas controladas e pré-especificadas injetadas nos ciclos de verificação já existentes no repositório, com que frequência e rapidez o sistema detecta cada falha e se recupera para um estado verificado?',
      ],
      why: [
        'Todo estudo deste repositório afirma ser reproduzível a partir do SQL e dos scripts versionados. Medir essa afirmação diretamente — em vez de presumir que um CI verde uma vez garante determinismo — testa o contrato operacional por trás do portfólio.',
        'O estudo é descritivo, pré-especificado e não causal. Ele testa as proteções já documentadas em docs/architecture.md sobre amostras sintéticas e relata intervalos exatos, observações brutas e desvios de protocolo em vez de afirmações de produção.',
      ],
      data: [
        'Objeto de estudo: o pipeline de verificação deste repositório rodando em runners ubuntu-24.04 hospedados pelo GitHub Actions contra um contêiner de serviço postgres:18, usando apenas amostras sintéticas (sem dados reais da Olist ou CVM e sem chamadas a APIs externas). A execução versionada registrou o cliente `psql` 16.16 no antigo campo `postgres`; o contêiner de serviço era postgres:18. O harness agora registra `select version()` do servidor, a tag/id da imagem e CPU/RAM separadamente; a matriz versionada antecede esses campos e não foi reexecutada. A matriz versionada também foi obtida sob a regra de invalidez mais estrita (qualquer exceção de cenário invalidava uma execução); o harness ajustado invalida apenas falhas de preparo e trata exceções pós-injeção como desfechos válidos.',
        'Amostra: 25 jobs independentes em runners limpos na execução #52748210516 do GitHub Actions no commit fixado c75d0bb (30/12/2026 UTC) — 10 execuções de reconstrução do pipeline de verificação em amostra sintética para RQ1 e 5 execuções em runners limpos para cada um dos 3 cenários de falha (15 execuções) para RQ2.',
        'Unidade de análise: um job em runner limpo (uma execução). Etapas dentro de uma mesma execução não são observações independentes. Fila do runner, provisionamento, checkout e limpeza pós-job ficam fora de rebuild_seconds.',
        'Exposição prévia: antes de escrever a ADR 0016, durações históricas do GitHub Actions foram inspecionadas em 30/12/2026 para checar viabilidade. Essas durações históricas são contexto, não dados do estudo; o protocolo não foi cego a elas.',
      ],
      method: {
        intro: [
          'O protocolo, os tamanhos de amostra, as fronteiras de etapas e as definições de falhas foram registrados na ADR 0016 antes de qualquer medição — uma pré-especificação interna registrada no git. Nenhum teste de significância ou p-valor é reportado.',
        ],
        steps: [
          'Pipeline fixo de 7 etapas em RQ1 (caches desativados): deps_install (uv sync --locked e npm ci), lint (ruff check e format --check), pytest, offline_contract (export_data.py --check --offline), dbt_ci (dbt build com amostra sintética em postgres:18), backup_verify (db-backup-verify --via-docker) e fingerprint (SHA-256 canônico sobre tabelas ordenadas de analytics_marts e web/src/data/*.json).',
          'Simulações controladas de falha em RQ2: S1 trunca o arquivo pg_dump em 50% após o registro do checksum e antes da verificação de restore; S2 injeta review_score=9 em uma cópia temporária da amostra de CI; S3 recua survey_date da amostra de staging do Focus para 21 dias atrás (além do SLO de frescor de 14 dias).',
          'Fronteiras de tempo: detection_seconds mede da conclusão da ativação da falha até o comando de verificação sair com código diferente de zero; recovery_seconds mede da detecção até o comando de recuperação retornar código 0. Preparo de amostra e injeção de falha ficam de fora.',
          'Estatísticas: intervalos de confiança exatos de Clopper–Pearson de 95% para proporções binomiais (sobre 10 em RQ1 e sobre 5 por cenário em RQ2), além de mediana, IIQ, mínimo, máximo e todas as 25 observações brutas versionadas em reliability_summary.json.',
        ],
      },
      findings: {
        intro: [
          'Na execução #52748210516 (commit c75d0bb, 30/12/2026 UTC), todas as 10 reconstruções do pipeline de verificação em amostra sintética tiveram sucesso (10/10, IC 95% exato de Clopper–Pearson: 69,2%–100%) e produziram 1 impressão digital SHA-256 única (9ee0c0353787...) em todas as 10 execuções.',
        ],
        bullets: [
          'Tempo de parede de reconstrução em RQ1 nas 10 execuções: mediana de 31,1 s (31,07 s), IIQ de 12,9 s (28,3–41,2 s), faixa de 27,5–43,8 s. Quatro execuções ficaram pouco acima de 41 s e seis entre 27,5 s e 31,7 s. As strings de SO registradas incluem kernels azure e aws; o estudo relata a dispersão de forma descritiva e não atribui os tempos a kernel ou tipo de host.',
          'Medianas por etapa em RQ1: dbt_ci 12,85 s, pytest 9,59 s, deps_install 6,48 s, backup_verify 2,06 s, offline_contract 0,50 s, fingerprint 0,29 s e lint 0,10 s. Juntos, dbt_ci e pytest respondem por mais de 70% da mediana de reconstrução.',
          'S1 — Integridade de backup/restore (dump truncado em 50%): detectado 5/5 (IC 95%: 47,8%–100%), mediana 0,36 s (faixa 0,21–0,40 s); recuperado 5/5 (IC 95%: 47,8%–100%), mediana 0,74 s (faixa 0,64–0,97 s).',
          'S2 — Quebra de esquema/contrato na amostra sintética (review_score=9): detectado 5/5 (IC 95%: 47,8%–100%), mediana 11,63 s (faixa 8,42–12,55 s); recuperado 5/5 (IC 95%: 47,8%–100%), mediana 10,16 s (faixa 9,05–13,48 s). Tanto detecção quanto recuperação exigem rodar dbt_ci.',
          'S3 — Quebra de SLO de frescor (survey_date do Focus com 21 dias > 14d): detectado 5/5 (IC 95%: 47,8%–100%), mediana 0,33 s (faixa 0,26–0,33 s); recuperado 5/5 (IC 95%: 47,8%–100%), mediana 0,33 s (faixa 0,25–0,33 s).',
          'Desvio de protocolo registrado: a execução inicial (#52747211762) teve 5 testes S1 inválidos porque o Docker gravou dump.pg como root durante o preparo, impedindo o truncamento pelo usuário do runner. O PR #91 corrigiu a propriedade do arquivo (--user uid:gid), e o estudo completo de 25 execuções foi reexecutado de forma limpa no commit c75d0bb (#52748210516).',
        ],
        outro: [
          'As taxas de 100% em reconstrução e detecção são efeitos teto em simulações determinísticas com amostras pequenas, não evidência de risco operacional zero. Mesmo em 10/10 e 5/5, os limites inferiores exatos de 95% são 69,2% e 47,8%.',
        ],
      },
      implications: {
        intro: [
          'Os resultados documentam o que os ciclos de verificação do repositório efetivamente capturam hoje e onde o tempo de reconstrução se concentra, sem reivindicar confiabilidade de produção.',
        ],
        items: [
          {
            title: 'Saídas determinísticas são verificadas, não presumidas',
            body: 'As 10 reconstruções do pipeline de verificação em amostra sintética produziram a impressão digital SHA-256 idêntica sobre as tabelas ordenadas de marts e os JSONs exportados. Qualquer ordenação não determinística ou deriva de ambiente quebraria essa checagem.',
          },
          {
            title: 'Proteções rápidas capturam falhas de integridade e frescor em menos de um segundo',
            body: 'A verificação de checksum/restore de S1 (mediana de 0,36 s) e o SLO de frescor de S3 (mediana de 0,33 s) falham rápido, enquanto quebras de esquema em S2 dependem de uma execução completa de dbt_ci (mediana de 11,63 s).',
          },
          {
            title: 'Desvios de protocolo pertencem ao relatório',
            body: 'A falha de propriedade root do Docker na execução #52747211762 expôs um bug real no preparo de S1. O PR #91 a corrigiu, mas os artefatos brutos dessa execução inválida não foram versionados, então ela é relatada apenas como desvio de protocolo e não tem trilha de auditoria independente no repositório.',
          },
        ],
      },
      limitations: [
        'Estudo de caso em CI de um único repositório com amostras sintéticas. Mede um único repositório em runners ubuntu-24.04 do GitHub Actions, não confiabilidade em produção, nem benchmark entre equipes, nem tempos transferíveis a um notebook ou outro CI.',
        'Amostras pequenas geram intervalos exatos largos. Com n = 10 em RQ1 o IC 95% de Clopper–Pearson para 10/10 é 69,2%–100%; com n = 5 por cenário em RQ2 o IC 95% para 5/5 é 47,8%–100%.',
        'Efeitos teto em simulações determinísticas. Truncar um dump, injetar review_score=9 e recuar survey_date são falhas scriptadas e controladas. Atingir 100% de detecção e recuperação reflete proteções determinísticas, não imunidade a incidentes reais.',
        'Desvio de protocolo: a execução inicial #52747211762 teve 5 testes S1 inválidos por propriedade root do Docker em dump.pg durante o preparo; corrigido no PR #91 (--user uid:gid) e reexecutado de forma limpa no commit c75d0bb (#52748210516). Seus artefatos brutos não foram retidos/versionados, então a execução inválida não é reproduzível de forma independente a partir do repositório. A matriz de 25 execuções versionada foi obtida sob a regra de invalidez mais estrita então vigente (qualquer exceção de cenário invalidava uma execução) e não foi reexecutada depois que o harness passou a invalidar apenas falhas de preparo; nenhuma exceção pós-injeção ocorreu nas execuções versionadas.',
        'Exposição prévia: durações históricas do GitHub Actions foram vistas antes de escrever a ADR 0016 para confirmar viabilidade; o protocolo não foi cego a elas.',
        'O módulo AWS em Terraform (infra/terraform/) é validado via terraform fmt -check, terraform validate e terraform test com mock_provider (sem credenciais AWS e sem apply real). Mocks não verificam aceitação real da API da AWS, limites de IAM ou custo.',
        'A pilha de observabilidade Prometheus e Grafana é uma demonstração efêmera local/CI, não um serviço hospedado ou contínuo de monitoramento em produção. Os tempos principais vêm de carimbos monotônicos do harness.',
        'Nenhuma afirmação causal. O estudo descreve reprodutibilidade e recuperação sob condições controladas; não estabelece que adicionar IaC ou observabilidade causou qualquer resultado.',
      ],
      reproduction: {
        intro:
          'Dispare o workflow dedicado do estudo de confiabilidade no GitHub Actions ou rode o agregador local e os testes sobre os relatórios por execução versionados.',
        commands: [
          'uv run python tasks.py reliability-analyze --input-dir <trials-dir> --out-json projects/07-pipeline-reliability/reports/reliability_summary.json --out-csv projects/07-pipeline-reliability/reports/reliability_trials.csv',
          'uv run python web/scripts/export_data.py --project p07',
          'uv run pytest projects/07-pipeline-reliability/tests',
        ],
        note:
          'Os resultados brutos por execução e o resumo da execução #52748210516 (commit c75d0bb) estão versionados em projects/07-pipeline-reliability/reports/reliability_summary.json e exportados para web/src/data/p07.json.',
      },
      charts: {
        stages: {
          title: 'Tempo de reconstrução do pipeline de verificação em amostra sintética por etapa',
          subtitle: 'Duração mediana em segundos nas 10 execuções em runners limpos ubuntu-24.04 sem cache (da mais lenta para a mais rápida)',
          note: 'p07.json · execução #52748210516 (commit c75d0bb). A mediana total de reconstrução é 31,07 s (IIQ 12,90 s, faixa 27,48–43,83 s). As medianas das etapas não somam exatamente a mediana total.',
          description:
            'Gráfico de barras horizontais das durações medianas por etapa nas 10 reconstruções do pipeline de verificação em amostra sintética: dbt_ci 12,85 s, pytest 9,59 s, deps_install 6,48 s, backup_verify 2,06 s, offline_contract 0,50 s, fingerprint 0,29 s e lint 0,10 s.',
        },
        faults: {
          title: 'Simulações controladas de falha (RQ2)',
          subtitle: 'Cinco execuções independentes em runners limpos por cenário (15 no total) com intervalos de confiança exatos de Clopper–Pearson de 95%',
          note: 'p07.json · execução #52748210516 (commit c75d0bb). Amostra pequena (n = 5) gera intervalos largos de 95% (47,8%–100%). 5/5 de detecção e recuperação refletem drills determinísticos.',
          description:
            'Tabela dos três cenários de falha: S1 integridade de backup/restore detectado 5/5 (mediana 0,36 s, faixa 0,21–0,40 s) e recuperado 5/5 (mediana 0,74 s, faixa 0,64–0,97 s); S2 quebra de esquema na amostra detectado 5/5 (mediana 11,63 s, faixa 8,42–12,55 s) e recuperado 5/5 (mediana 10,16 s, faixa 9,05–13,48 s); S3 quebra de SLO de frescor detectado 5/5 (mediana 0,33 s, faixa 0,26–0,33 s) e recuperado 5/5 (mediana 0,33 s, faixa 0,25–0,33 s).',
        },
        trials: {
          title: 'Tempo de parede bruto nas 10 reconstruções do pipeline de verificação em amostra sintética',
          subtitle: 'Tempos individuais por execução em segundos contra a linha de referência da mediana de 31,1 s (todas as 10 passaram com o mesmo SHA-256)',
          note: 'p07.json · execução #52748210516 (commit c75d0bb). Passe o cursor sobre uma barra para ver a string de SO registrada (contexto descritivo apenas; sem atribuição a kernel/host). Fila do runner e checkout ficam de fora conforme ADR 0016.',
          description:
            'Gráfico de barras das 10 reconstruções do pipeline de verificação em amostra sintética variando de 27,48 s (rq1-10) a 43,83 s (rq1-08), com linha tracejada na mediana de 31,07 s.',
        },
      },
    },
    'slm-viability': {
      metaTitle: 'Estudo de Decisão: Viabilidade e Risco de SLMs na Borda — Anderson Tavares',
      metaDescription:
        'Estudo de decisão de engenharia pré-especificado sobre SLMs locais em 4 GB vs APIs de nuvem econômicas: fronteira de Pareto, TCO Monte Carlo ($3,30 vs $83,57 em 21,75M tok/mês; nuvem venceu todos os 10.000 sorteios da linha de base), composição de falhas multi-agente, LGPD/ANPD e simulador interativo.',
      kicker: 'Projeto 09 · Estudo de Decisão: Viabilidade e Risco de SLMs na Borda',
      shortTitle: 'Viabilidade de SLMs na borda',
      title: 'Estudo de Decisão: Viabilidade e Risco de SLMs na Borda',
      deck:
        'Rodar Small Language Models (0,5B–4B) localmente em hardware de borda de 4 GB é frequentemente vendido como mais barato e seguro do que APIs em nuvem. Conectar telemetria fixada de GTX 1050 Ti do llm-research-bench a um modelo pré-especificado de TCO, fila e risco mostra o oposto para cargas típicas de PMEs: APIs econômicas em nuvem venceram todos os 10.000 sorteios Monte Carlo da linha de base no volume VarejoSul; as exceções exigem restrição estrita de air-gap/LGPD ou economia sustentada acima do equilíbrio, com escala multi-nó declarada como cenário não benchmarkado.',
      heroStats: [
        {
          value: '$3,30 vs $83,57',
          label: 'nuvem vs borda 4 GB / mês',
          note: 'VarejoSul Ops (21,75M tok/mês): Gemini 2.5 Flash-Lite ($3,30) e GPT-4o-mini ($4,95) vs borda com 4h/mês de operação ($83,57; $13,57 com 0h). Monte Carlo P(Borda vence) = 0,0% (0/10.000 sorteios).',
        },
        {
          value: '34,3 pal/s',
          label: 'joelho Pareto em PT-BR',
          note: 'Gemma-4:E2B (IQ4_XS + MTP): 1.510 MiB de VRAM primária de system-performance (trials empíricos separados: 2.036,7 MiB), qualidade composta 0,520, taxa extra de tokens PT-BR de +22,7% contra +111,8% no SmolLM2:1.7B.',
        },
        {
          value: '30/30 vs 18/30',
          label: 'JSON Schema estrito vs object',
          note: 'McNemar exato p = 0,000488 em ~7k ctx; IC 95% de Wilson 88,6–100% (30/30) vs 42,3–75,4% (18/30). Margem OOM via Ridge LOO/LOGO: Δ_OOM = 495,2 MiB (R² LOO = 0,87, LOGO = 0,85, n = 7 modelos).',
        },
      ],
      sectionLabels: {
        question: 'A pergunta',
        why: 'Por que importa',
        data: 'Dados e escopo',
        method: 'Método',
        findings: 'O que a análise mostra',
        implications: 'Regras de decisão',
        limitations: 'Limitações',
        reproduction: 'Reproduzir',
      },
      tocTitle: 'Nesta página',
      question: [
        'Para uma carga operacional real de uma PME, rodar um Small Language Model de 0,5B–4B localmente em hardware commodity de 4 GB (teto seguro ≤ 3.840 MiB de VRAM) realmente compensa contra APIs econômicas em nuvem quando CapEx, energia, manutenção de engenharia e fila são precificados?',
        'Quando uma orquestração multi-agente de 3 etapas perde para uma única chamada com schema estrito, quando uma cascata de 2 níveis supera especialistas co-residentes e quando o time deve pular ML customizado em favor de n8n + regras determinísticas + API em nuvem com Zero Data Retention (ZDR)?',
      ],
      why: [
        'Benchmarks brutos de hardware — tokens por segundo em um único prompt — não respondem à decisão de construir ou comprar de um gestor de engenharia. Impostos de tokenização em português de até +111,8%, abismos de KV-cache e 4 horas/mês de manutenção de GPU invertem um nó local aparentemente barato.',
        'Ao mesmo tempo, equipes brasileiras enfrentam obrigações reais de transferência internacional na LGPD (Resolução ANPD nº 19/2024) e armadilhas sutis de API: endpoints padrão em nuvem podem oferecer Zero Data Retention (ZDR) sob DPA, enquanto APIs Batch com desconto frequentemente retêm payloads de forma assíncrona e violam políticas rígidas de dados pessoais.',
      ],
      data: [
        'Telemetria medida de hardware (licença MIT): fixada do repositório irmão https://github.com/AndersonTavares0/llm-research-bench no commit d4fbafa0 com seis snapshots verificados por SHA-256 em uma NVIDIA GeForce GTX 1050 Ti (4096 MiB GDDR5, 112 GB/s, 75 W TDP, Proxmox VE CT 108, llama.cpp b12024). As métricas primárias de system-performance vêm de system_metrics.json (4 modelos verificados campo a campo); os outros 3 modelos mantêm proveniência de researchData.json, e os 10 trials do benchmark empírico ficam armazenados separadamente como segunda condição medida.',
        'Separação estrita de evidências conforme ADR 0017: 7 SLMs avaliados (0,5B–4,0B), 5 benchmarks medidos (teto de geração, gramática JSON Schema, tool calling nativo vs JSON, precisão de KV-cache/needle, offload de camadas) e 21 linhas de sweep são [MEASURED]; slots de concorrência (n = 3) e piloto HotpotQA (n = 15) são [PARTIAL]; trilhas defensivas de cibersegurança (bm-defensive-cwe, bm-defensive-cve, bm-defensive-chatbot) são [UNMEASURED / READY] e tratadas como fronteira de segurança não verificada.',
        'Cenário empresarial trabalhado [SCENARIO / ECONOMIC MODEL]: VarejoSul Ops é uma operadora brasileira hipotética de e-commerce/logística com 15.000 chamados/mês (1.200 tokens de entrada + 250 de saída = 21,75M tokens/mês, pico de 3×), varrida de 5M a 500M tokens/mês contra tarifas datadas de 30/12/2026 (Gemini 2.5 Flash-Lite, Claude Haiku 5.5, GPT-4o-mini, GPT-5.4-mini) e energia comercial brasileira (estimativa tributada de $0,19/kWh).',
      ],
      method: {
        intro: [
          'O contrato de proveniência, o cenário empresarial, os limites econômicos, o protocolo de ML sem vazamento e a rubrica Go / Condicional / No-Go de 7 cenários foram fixados na ADR 0017 antes de rodar o motor de decisão; correções pós-revisão e a premissa de cenário multi-nó estão registradas na ADR 0018.',
        ],
        steps: [
          'Pipeline de marts dbt: as tabelas brutas de SLM permanecem em TEXT, são tipadas no staging com macros seguras (incluindo safe_boolean) e constroem mart_slm_pareto_frontier, mart_slm_sweep_envelope e mart_slm_tco_baseline com chaves testadas e asserções singulares de teto físico.',
          'Fronteira de Pareto em 3 objetivos: maximizar qualidade composta (ARC, HellaSwag, GSM8K, IFEval), velocidade efetiva em português (generation_tok_s / pt_br_fertility) e folga de VRAM dentro do teto seguro de 3.840 MiB (reserva de 256 MiB para SO/driver).',
          'TCO determinístico e Monte Carlo (N = 10.000, semente 42): precifica hardware recondicionado de $270 em 36 meses ($7,50/mês), energia de 40 W ocioso / 135 W sob carga em 720 h/mês e utilização derivada de demanda/capacidade (volume / nós / 472), mais 0–8 h/mês de operação ($17,50/h base), variando tarifas de API em ±50% e energia em ±30%. Acima do teto de 330,4M tok/mês (70% do daemon de um nó), o cenário escala nós (CapEx/ocioso linearmente; operação 1 + 0,5 × (nós − 1)); 500M usa 2 nós. Retrabalho de qualidade, cache ZDR e descontos de batch são cenários rotulados à parte, não somados ao TCO da linha de base.',
          'ML preditivo sem vazamento em n = 7 modelos (4 famílias): regressão Ridge Leave-One-Out e Leave-One-Group-Out por família prevendo pico de VRAM e log(velocidade de decodificação) estritamente a partir de atributos estáticos pré-execução (parâmetros, bits de quantização, contexto, bits de KV, MTP), incluindo a interação bilinear ctx×KV (ctx_kv_mbit). Nos 7 modelos ctx_kv_mbit é constante e só parâmetros, bits de quantização e MTP variam; ICs bootstrap de 1.000 sorteios acompanham as métricas, e as 21 linhas de sweep são resumidas à parte sem tratar inclinações de KV de um único modelo como medição por arquitetura. Os resíduos q95 permanecem diagnósticos; o Δ_OOM recomendado é o maior resíduo positivo fora da amostra (495,2 MiB) para orçamento conservador de VRAM.',
        ],
      },
      findings: {
        intro: [
          'Em 10.000 simulações Monte Carlo da linha de base no volume da VarejoSul Ops (21,75M tok/mês), APIs econômicas em nuvem venceram todos os sorteios (0/10.000 para a borda): Gemini 2.5 Flash-Lite custa $3,30/mês e GPT-4o-mini custa $4,95/mês, contra $83,57/mês na borda com 4 h/mês de operação (e $13,57/mês mesmo com 0 h/mês).',
        ],
        bullets: [
          'Fronteira de Pareto e imposto de tokenização em português: 4 dos 7 modelos são ótimos de Pareto (Gemma-4:E2B MTP, Qwen2.5:0.5B, SmolLM2:1.7B, Qwen3.5:4B). O Gemma-4:E2B (MTP) é o ponto de joelho em 34,3 palavras PT-BR/s efetivas (46,3 tok/s, fertilidade 1,35, imposto de +22,7%) e pico de 1.510 MiB. O SmolLM2:1.7B decodifica mais tokens brutos (52,1 tok/s), mas sofre imposto PT-BR de +111,8% (fertilidade 2,33), caindo para 22,4 palavras PT-BR/s.',
          'Equilíbrio econômico vs capacidade de GPU única: com 4 h/mês de operação, o equilíbrio fechado de nó único é 60,6M tok/mês contra GPT-5.4-mini, 414,8M contra GPT-4o-mini, 586,7M contra Claude Haiku 5.5 e 668,1M contra Gemini 2.5 Flash-Lite (0 h/mês: 9,5M, 64,8M, 91,7M e 104,5M). Uma GTX 1050 Ti com Gemma-4:E2B atinge o teto em 330,4M tok/mês (70% daemon 24/7) e 90,9M em horário comercial, então uma placa de 4 GB satura antes de vencer o Flash-Lite econômico. Acima desse teto o cenário escala nós: 500M usa 2 nós ($144,71/mês na borda com 4 h/mês vs $75,86/mês no Gemini e $113,79/mês no GPT-4o-mini). Estimativas de equilíbrio multi-nó são extrapolações de cenário, não benchmarks de cluster: GPT-4o-mini cruza em ~655,4M tok/mês, enquanto Gemini e Claude não cruzam até 2.000M; GPT-5.4-mini já cruza em 60,6M no nó único.',
          'Confiabilidade de gramática e ferramentas derruba cadeias multi-agente ingênuas: JSON Schema estrito atingiu 30/30 saídas válidas contra 18/30 no json_object irrestrito (McNemar exato p = 0,000488), e o teto de 512 tokens curou todos os 6 truncamentos (24/30 → 30/30). ICs 95% de Wilson são 88,6–100% para 30/30 JSON Schema e 42,3–75,4% para 18/30 json_object; tool calling nativo atinge 18/18 (82,4–100%) contra uma faixa 2–8/18 via JSON que mistura contextos de 1,9k/3,8k/7k. Encadear 3 etapas irrestritas multiplica tokens em ~3,5×; Monte Carlo Beta-binomial dá 21,6% de confiabilidade pontual (IC 95% 7,5–43,6%) para json_object e 0,0014–2,9% / 1,3–29,2% para ferramentas JSON low/high, sem afirmar 1,0 pontual; 3 especialistas de 2B co-residentes exigem ~4.530 MiB (OOM).',
          'Chatbots interativos multiusuário são No-Go em borda de 4 GB: com 5 usuários simultâneos, a estimativa determinística de serviço×5 chega a ~39,8 s (sensibilidade empírica de concorrência ~41,65 s, sem p95 medido), quase 10× um SLA de 4 s, e as três suítes defensivas (bm-defensive-cwe, bm-defensive-cve, bm-defensive-chatbot) seguem não medidas (status = ready).',
          'Orçamento OOM em amostra pequena (n = 7 modelos, com ctx_kv_mbit constante e só parâmetros, bits de quantização e MTP variando): Ridge LOO atinge R² = 0,872 (MAE 224,9 MiB; IC bootstrap 95% 0,18–0,93) e LOGO por família R² = 0,851 (MAE 228,2 MiB; IC −0,02–0,94) para pico de VRAM; a velocidade fica em R² = 0,569 (MAE 11,4 tok/s) no LOO e R² = 0,735 (MAE 9,5 tok/s) no LOGO. A margem conservadora recomendada é Δ_OOM = 495,2 MiB (maior resíduo positivo fora da amostra; q95 LOO 394,2 MiB), colocando o Gemma-4:E2B em 1.510 + 495,2 = 2.005,2 MiB, ainda abaixo de 3.840 MiB.',
        ],
        outro: [
          'Use o simulador interativo abaixo para testar como volume, usuários simultâneos, horas de operação e restrições de air-gap/LGPD alteram o veredito entre n8n + API em Nuvem, Cascata em 2 Níveis, SLM Local na Borda e No-Go Chatbot.',
        ],
      },
      implications: {
        intro: [
          'A matriz de 7 cenários traduz a telemetria de hardware em quatro regras concretas de engenharia.',
        ],
        items: [
          {
            title: 'Adote n8n + regras determinísticas + API ZDR abaixo do ponto de equilíbrio',
            body: 'Sem proibição de saída de dados e abaixo do equilíbrio single-node da nuvem mais barata (60,6M vs GPT-5.4-mini; 414,8M vs GPT-4o-mini; 586,7M vs Claude Haiku 5.5; 668,1M vs Gemini 2.5 Flash-Lite), orquestração low-code chamando Gemini 2.5 Flash-Lite ou GPT-4o-mini em endpoint Zero Data Retention (ZDR) com DPA aderente à Resolução ANPD 19/2024 vence a operação de GPU local em custo, latência e prazo. Evite Batch APIs sem ZDR para dados pessoais.',
          },
          {
            title: 'Implante Gemma-4:E2B localmente apenas sob air-gap/LGPD ou escala sustentada em lote',
            body: 'Quando saída zero de dados é obrigatória, um daemon single-slot de Gemma-4:E2B (IQ4_XS + MTP) com gramática JSON Schema estrita e teto ≥ 512 é GO dentro de 3.840 MiB de VRAM (incluindo a margem OOM conservadora de 495,2 MiB).',
          },
          {
            title: 'Troque cadeias multi-agente de 3 etapas por 1 chamada estruturada ou cascata em 2 níveis',
            body: 'Co-residir três especialistas de 2B gera OOM (4.530 MiB > 4.096 MiB). Se roteamento for necessário, combine um nível determinístico/0,5B (621 MiB) com um modelo residente de 2B (2.131 MiB no total) ou escale a cauda difícil de 20% para nuvem — auditando o recall do roteador antes de ir para produção.',
          },
          {
            title: 'Não coloque um chatbot aberto em borda de 4 GB',
            body: 'Use um roteador determinístico de intenções / máquina de estados para os 80%+ de consultas rotineiras e restrinja geração LLM a caminhos de fallback protegidos até que suítes defensivas contra prompt injection sejam medidas.',
          },
        ],
      },
      limitations: [
        'GPU física única no testbed. Toda a telemetria [MEASURED] vem de uma única NVIDIA GTX 1050 Ti (Pascal, 4096 MiB GDDR5, 112 GB/s, sem Tensor Cores). Campos primários de system-performance (4 modelos) e a condição empírica separada de 10 trials (Gemma-4:E2B 2.036,7 MiB) ficam separados; 3 modelos não têm linha em system_metrics. Os números não se transferem diretamente para RTX série 30/40, Apple Silicon ou GPUs de datacenter.',
        'Caso empresarial trabalhado é hipotético. VarejoSul Ops (15.000 chamados/mês, 21,75M tok/mês) é um cenário transparente de decisão, não um log de produção real. A potência total do sistema (40 W ocioso / 135 W sob carga) é estimativa de engenharia, não medição em wattímetro.',
        'Estimador de ML com amostra pequena (n = 7 modelos em 4 famílias; ctx_kv_mbit é constante e só parâmetros, bits de quantização e MTP variam; n = 6 pontos de sweep ctx/KV). Ridge LOO/LOGO ilustra validação sem vazamento com ICs bootstrap de 1.000 sorteios e calibração empírica da margem OOM conservadora (495,2 MiB de resíduo máximo; diagnósticos q95 394,2/445,8 MiB); as 21 linhas de sweep são resumidas à parte e inclinações de KV de um único modelo não são tratadas como medição por arquitetura.',
        'O TCO multi-nó acima de 330,4M tok/mês é uma extrapolação de cenário. CapEx e energia ociosa escalam linearmente com os nós, e a operação por 1 + 0,5 × (nós − 1); não foi benchmarkado em um cluster real de dois nós.',
        'Economia apenas de cenário. Retrabalho de qualidade, cache ZDR, descontos de batch e equilíbrio multi-nó são cenários rotulados construídos a partir de taxas de falha medidas ou tarifas datadas; não entram no TCO da linha de base e precisam de logs/contratos de produção para validação.',
        'A latência de chatbot usa aproximação determinística serviço×5 sem p95 medido; slots de concorrência (n = 3 leases, contexto não equivalente) são piloto direcional.',
        'O oracle de cascata é exploratório em host separado RTX 3060 Ti 8 GiB (n = 100 por dataset, uma rodada greedy por braço, sem réplicas técnicas); os testes de McNemar não são significativos e o oracle é limite superior, não roteador implantável.',
        'Trilhas defensivas de cibersegurança não medidas. bm-defensive-cwe, bm-defensive-cve e bm-defensive-chatbot estão prontas em especificação (measured = false) no llm-research-bench; implantações críticas em segurança e chatbots abertos permanecem NO-GO até medição em GPU.',
        'Tarifas voláteis. Preços de APIs em nuvem e tributos de energia no Brasil mudam com frequência; tarifas datadas de 30/12/2026 e faixas Monte Carlo de ±50% / ±30% mitigam deriva pontual, mas não a eliminam.',
      ],
      reproduction: {
        intro:
          'Carregue a telemetria fixada do llm-research-bench, construa e teste os marts dbt de SLM, rode o motor de decisão em Python e exporte p09.json.',
        commands: [
          'uv run python tasks.py slm-load',
          'uv run python tasks.py dbt-build --select stg_slm_models+',
          'uv run python tasks.py slm-analyze',
          'uv run python tasks.py slm-analyze --check',
          'uv run python tasks.py web-export --project p09',
          'uv run pytest projects/09-slm-viability/tests',
        ],
        note:
          'Telemetria upstream fixada de https://github.com/AndersonTavares0/llm-research-bench (commit d4fbafa, MIT) com seis snapshots verificados por SHA-256; métricas primárias de system-performance e trials empíricos mantêm proveniência distinta. O relatório completo está versionado em projects/09-slm-viability/reports/slm_viability.json e exportado para web/src/data/p09.json; um teste de paridade em Python exercita a lógica do simulador TypeScript.',
      },
      charts: {
        pareto: {
          title: 'Fronteira de Pareto em 4 GB de VRAM: qualidade vs velocidade efetiva em português',
          subtitle: 'Palavras PT-BR efetivas por segundo (descontando fertilidade do tokenizador) contra qualidade composta em 4 benchmarks; área da bolha = pico de VRAM',
          note: 'p09.json · llm-research-bench commit d4fbafa (GTX 1050 Ti, 4096 MiB). Todos os 7 modelos ficam dentro do teto seguro de 3.840 MiB; 4 são ótimos de Pareto.',
          description:
            'Gráfico de dispersão de 7 SLMs mostrando palavras PT-BR efetivas por segundo no eixo X e qualidade composta no eixo Y, com tamanho proporcional ao pico de VRAM. Quatro modelos formam a fronteira de Pareto: Qwen2.5:0.5B (56,0 pal/s, 0,305), SmolLM2:1.7B (22,4 pal/s, 0,398), Gemma-4:E2B MTP (34,3 pal/s, 0,520 — ponto de joelho) e Qwen3.5:4B (13,4 pal/s, 0,540).',
        },
        tco: {
          title: 'Sensibilidade de TCO mensal entre 5M e 500M tokens/mês',
          subtitle: 'Borda local 4 GB (4h de operação, 0h hobby e faixa Monte Carlo P10–P90 em 10.000 simulações) vs APIs econômicas em nuvem',
          note: 'p09.json · Tarifas ADR 0017 em 30/12/2026 (82,8% entrada / 17,2% saída). Eixo de custo logarítmico; linha vertical tracejada marca VarejoSul Ops (21,75M tok/mês) e 330,4M marca o teto do cenário de dobra de nó.',
          description:
            'Gráfico logarítmico de linhas com faixa sombreada comparando custo mensal em USD de 5M a 500M tokens. Borda Local 4h varia de $83,11 a $144,71 entre 5M e 500M tokens (1 nó até 250M; 2 nós em 500M). Em 21,75M tokens, a faixa Monte Carlo P10–P90 é $27,87–$140,76; Claude Haiku 5.5 e a cascata de 2 níveis são exibidos. Em 21,75M tokens, Gemini 2.5 Flash-Lite custa $3,30 e GPT-4o-mini $4,95. GPT-5.4-mini cruza Borda Local 4h em 60,6M tokens.',
        },
        simulator: {
          title: 'Simulador interativo: A Nuvem Vence Salvo…',
          subtitle: 'Ajuste volume mensal de tokens, usuários simultâneos, horas de operação e regras de air-gap/LGPD para ver qual restrição ativa muda o veredito.',
          note: 'Modelo determinístico em TypeScript espelhando as fórmulas da ADR 0017 / p09.json e de tco.py a partir de simulator_assumptions ($7,50/mês de CapEx por nó, 40 W ociosos + 95 W incrementais = 135 W sob carga a $0,19/kWh em 720 h/mês, $17,50/h de operação; um nó cobre 330,4M tok/mês no teto de 70% do daemon sobre 472M de capacidade física, escalando nós acima de 330,4M com amortização de 0,5× de operação por nó extra). Semânticas de lote e SLA interativo são separadas; não há p95 medido.',
          description:
            'Simulador interativo de decisão com cenários prontos VarejoSul Ops (21,75M), Air-Gap LGPD (30M) e Lote em Escala (200M), quatro controles, rótulos separados de lote/interativo e painel de veredito ao vivo.',
        },
        architectures: {
          title: 'Comparação de arquiteturas em 4096 MiB de VRAM',
          subtitle: 'Cinco padrões de implantação avaliados em amplificação de tokens, residência em 4 GB de VRAM, postura OWASP/LGPD e veredito operacional',
          note: 'p09.json · Baseado nas pegadas de Gemma-4:E2B (1.510 MiB de VRAM primária de system-performance) e Qwen2.5:0.5B (621 MiB) e na confiabilidade medida de gramática/ferramentas com intervalos de Wilson.',
          description:
            'Tabela comparando Single-Pass Structured (Go), Multi-Agent 3-Step (No-Go, 4.530 MiB OOM), 2-Tier Cascade (Condicional, 2.131 MiB), n8n + Cloud API (Go padrão abaixo do equilíbrio) e Open Chatbot (No-Go, 5.329 MiB com cinco slots KV, segurança não medida e colapso de SLA).',
        },
        scenarios: {
          title: 'Matriz pré-especificada de 7 cenários Go / Condicional / No-Go',
          subtitle: 'Vereditos avaliados estritamente contra a rubrica de decisão da ADR 0017, com correções pós-revisão na ADR 0018',
          note: 'p09.json · Formas geométricas (● Go, ▲ Condicional, ◆ No-Go) codificam os vereditos sem depender apenas de cor.',
          description:
            'Tabela de 7 cenários: VarejoSul SaaS padrão (No-Go), Extração JSON Air-Gap LGPD (Go), Triagem em Lote Alto Volume (Condicional), Multi-Agente 3 Etapas (No-Go), Chatbot Interativo Multiusuário (No-Go), Multi-Especialista vs Cascata em 2 Níveis (Condicional) e SLM Customizado vs n8n + API em Nuvem (Go).',
        },
      },
    },
  },
  about: {
    metaTitle: 'Sobre — Anderson Tavares',
    metaDescription:
      'Estudante de ciência de dados focado em engenharia de dados/ML e confiabilidade, com base em infraestrutura, cloud e DevOps. PostgreSQL, dbt, Python, Docker e GitHub Actions, com pipelines reproduzíveis e limites explícitos.',
    title: 'Anderson Tavares',
    intro: [
      'Estudante de ciência de dados focado em engenharia de dados/ML e confiabilidade, com base em infraestrutura, cloud e DevOps. Trabalho com PostgreSQL, Docker, dbt, Python e GitHub Actions para que cada tabela, modelo e figura possa ser reconstruído, testado e verificado do zero.',
      'Este portfólio é organizado como dois casos-âncora e um arquivo metodológico: operações Olist (Estudos 01–04), Confiabilidade & ML (Estudos 07 e 09) e dois testes nulos pré-especificados em dados públicos brasileiros (Estudos 05 e 06). O Estudo 08 (Pix) está pausado upstream e não publicado.',
    ],
    lookingFor: 'Em busca de vagas de início de carreira em engenharia de dados/ML e confiabilidade, com base em infraestrutura, cloud e DevOps.',
    toolsHeading: 'Com o que eu trabalho',
    tools: [
      { area: 'Consulta e modelagem', items: 'PostgreSQL, dbt, SQL avançado (funções de janela, CTEs), modelagem dimensional' },
      { area: 'Análise', items: 'Python (pandas, scikit-learn, matplotlib, seaborn), raciocínio estatístico, modelagem de tópicos' },
      { area: 'Engenharia', items: 'Git, Docker, pytest, GitHub Actions, uv, Terraform (validado com mock), React e TypeScript para o site publicado' },
      { area: 'Confiabilidade', items: 'Checagens reproduzíveis de CI, drills controlados de falha, proveniência SHA-256, paridade offline de artefatos' },
      { area: 'Comunicação', items: 'Redação técnica, memorandos de decisão, documentação bilíngue (EN/PT)' },
    ],
    methodHeading: 'Método e evidência',
    methodBody:
      'O pipeline compartilhado, os níveis de evidência, as limitações, os comandos de reprodução, as licenças e os registros de decisão são documentados uma vez na página Método e no arquivo, para não serem repetidos aqui.',
    methodCta: 'Ler o método',
    contactHeading: 'Contato',
    contactNote:
      'O caminho mais rápido para falar comigo é e-mail. Posso apresentar o SQL, o desenho de avaliação, as checagens de CI ou as partes que não funcionaram.',
    links: [
      { label: 'GitHub', value: 'AndersonTavares0', href: 'https://github.com/AndersonTavares0' },
      { label: 'LinkedIn', value: 'andersonlimatavares', href: 'https://www.linkedin.com/in/andersonlimatavares' },
      { label: 'E-mail', value: 'anderson.g.tavares@gmail.com', href: 'mailto:anderson.g.tavares@gmail.com' },
    ],
    note:
      'O código é MIT. O conjunto Olist é CC BY-NC-SA 4.0, não comercial, e não é redistribuído aqui. Todos os números publicados são agregados dos marts testados; nenhum texto bruto de avaliação é reproduzido.',
  },
  footer: {
    line: 'Applied Data Science — dois casos orientados a evidência e um arquivo metodológico.',
    source: 'Fonte e reprodução',
    licence: 'Código MIT · Dados CC BY-NC-SA 4.0',
    note: 'Site estático. Sem rastreamento, sem cookies, sem analytics.',
  },
  common: {
    figure: 'Figura',
    sourceLabel: 'Fonte',
    definition: 'Definição',
    readCase: 'Ler o estudo de caso',
    published: 'Publicado',
    methodLabel: 'Método',
    limitationLabel: 'O que isto não pode dizer',
    openSource: 'Ver o repositório',
    backHome: 'Voltar à página inicial',
  },
}
