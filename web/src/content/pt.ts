import type { SiteContent } from './types'

export const pt: SiteContent = {
  nav: {
    projectNav: 'Navegação dos estudos',
    nextProject: 'Próximo estudo',
    previousProject: 'Estudo anterior',
    sourceNote: 'Todo número é reproduzível a partir do SQL e dos scripts versionados.',
  },
  summaries: {
    'retail-analytics': {
      question: 'Quais fatores estão associados à satisfação do cliente e à recompra?',
      headline: 'R$ 16,0 mi de valor de pagamento registrado. 96,9% dos clientes compram uma única vez.',
      headlineNote: 'O atraso se concentra no corredor São Paulo → Rio: 14,17% de atraso, contra 4,66% dentro de São Paulo. O Projeto 04 mostra que a maior parte da diferença cai no 4º tri de 2017 e no 1º de 2018. O padrão é associativo; os dados não identificam a transportadora nem a causa.',
    },
    'late-delivery': {
      question: 'No momento da compra, é possível ordenar os pedidos pelo risco de atrasar?',
      headline: 'AUC 0,723. Os 10% de maior risco concentram 27,8% dos atrasos.',
      headlineNote: 'Isso equivale a 2,78× a taxa base. Uma fila em produção ainda exige modelo de custo e piloto prospectivo.',
    },
    'voice-of-customer': {
      question: 'Do que falam 9.139 reclamações escritas, e como os pedidos atrasados diferem?',
      headline: 'Prazo e espera da entrega aparecem mais nas reclamações de atrasados: 57,3% contra 24,8%.',
      headlineNote: 'Tópicos de produto somam 47,9% das reclamações de pedidos no prazo contra 7,7% das de atrasados. O corpus é formado por avaliações escritas de nota baixa.',
    },
    'route-or-period': {
      question: 'O atraso acompanha a rota São Paulo→Rio ou o calendário?',
      headline: 'A diferença dentro do vendedor é +21,4 pp no episódio definido a posteriori e +0,7 pp fora dele.',
      headlineNote: 'Uma descrição exploratória do episódio, não um teste puro de rota contra período. Outros destinos também pioraram. Os vendedores diferem entre os recortes, e o conjunto não diz o que aconteceu.',
    },
    'focus-vs-naive': {
      question: 'A mediana de previsões da pesquisa Focus, compilada pelo Banco Central, supera uma regra que não precisa de pesquisa?',
      headline: 'O Focus erra menos em todas as origens, mas nenhum teste principal resiste a Holm; uma sensibilidade pré-especificada cruza em 0,049.',
      headlineNote: 'Vinte e quatro alvos anuais, duas referências ingênuas e a correção de Holm. O RMSE relativo vai de 0,48 a 0,96. As oito células do resultado principal contêm sete testes distintos (as duas referências de janeiro coincidem) e nenhuma rejeita; sem 2015 e 2021 a sensibilidade de outubro contra o ano anterior chega a Holm 0,049.',
    },
    'cvm-leverage': {
      question: 'Entre as empresas listadas não financeiras, a cobertura de juros caiu mais nas muito alavancadas entre 2020 e 2025?',
      headline: 'Sem evidência de diferença, e a estimativa pontual tem o sinal oposto ao da hipótese.',
      headlineNote: 'A variação mediana do grupo de alta alavancagem aponta para o outro lado (-0,09 contra -0,53, diferença de +0,44), mas o intervalo de 95% de -0,63 a 1,46 inclui zero e o p é 0,106. 235 empresas, e 139 de 374 saem do painel: 127 não têm demonstração em um dos dois anos ou em ambos e 12 têm nos dois sem cobertura definida em ambos.',
    },
    'pipeline-reliability': {
      question: 'O pipeline de verificação deste repositório se reconstrói de forma determinística em runners limpos, e quão rápido suas proteções detectam e se recuperam de falhas controladas?',
      headline: '10/10 reconstruções do pipeline de verificação em amostra sintética (mediana 31,1 s, 1 SHA-256); 15/15 falhas controladas detectadas e recuperadas.',
      headlineNote: 'Estudo de caso em CI de um único repositório com amostras sintéticas (execução #52748210516, commit c75d0bb). Intervalos largos de Clopper–Pearson (69,2%–100% para n = 10; 47,8%–100% para n = 5), efeito teto em simulações determinísticas e um desvio de protocolo documentado e corrigido no PR #91.',
    },
    'slm-viability': {
      question: 'Quando um SLM local em 4 GB realmente vence APIs econômicas em nuvem, quando multi-agente falha e precisamos mesmo de um chatbot?',
      headline: 'Em 21,75M tok/mês, nuvem custa $3,30/mês vs $83,57/mês na borda local; o local é GO para extração em air-gap e condicional em alto volume.',
      headlineNote: 'Telemetria de uma GTX 1050 Ti (4096 MiB) do llm-research-bench + cenário hipotético VarejoSul Ops. Gemma-4:E2B lidera com 34,3 palavras PT-BR/s; multi-agente e chatbots para 5 usuários são No-Go; trilhas defensivas seguem não medidas.',
    },
  },

  projects: {
    'retail-analytics': {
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
        'Os números de corredor cobrem 95.967 das 96.476 entregas. Pedidos com vários vendedores são comuns (1.278 pedidos contêm itens de mais de um vendedor), mas apenas 509 pedidos entregues têm vendedores em mais de um estado e por isso não têm corredor único; pedidos com vários vendedores no mesmo estado mantêm o corredor.',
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
          'uv run python tasks.py dbt-build --olist',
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
          note: 'fct_orders. O vermelho marca pedidos cancelados ou indisponíveis: houve pagamento, então eles permanecem no total. Receita realizada excluiria esses pedidos e eventuais reembolsos.',
          description:
            'Gráfico de lollipop do valor de pagamento registrado por status em escala logarítmica. Pedidos entregues somam R$ 15,42 mi; enviados R$ 177 mil; cancelados R$ 143 mil e indisponíveis R$ 126 mil, ambos destacados; os demais status são menores.',
        },
      },
    },
    'late-delivery': {
      title: 'Previsão de Risco de Atraso e Validação Temporal',
      deck:
        'Um classificador restrito ao que se sabe quando o pedido é feito, avaliado em uma amostra temporal. O resultado é um sinal de ranking modesto e um no-go claro para implantação.',
      heroStats: [
        { value: '32.150', label: 'pedidos na amostra temporal', note: '4,42% de atraso. Treino em 43.691 pedidos maduros com 5,61%.' },
        { value: '0,723', label: 'ROC AUC', note: 'Intervalo de bootstrap de 95%: 0,711–0,737.' },
        { value: '2,78×', label: 'lift no topo de 10%', note: 'Recall de 27,8% com precisão de 12,3%.' },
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
        'A resposta é sim, fracamente. O ranking é melhor que uma baseline por estado do cliente e pior que uma fila pronta para produção. A parte interessante não é a AUC; é a avaliação: uma regra de treino anterior selecionava pedidos pela velocidade de entrega, e revisões posteriores foram avaliadas na mesma amostra.',
      ],
      why: [
        'Um score de checkout só gera valor operacional quando quatro elementos são nomeados antes: quem faz a triagem (ex.: mesa de operações ou fila de suporte ao vendedor), a capacidade diária que a equipe consegue atender, a ação concreta sobre o pedido sinalizado (escalonamento de transportadora, aviso proativo ou ajuste de prazo) e o custo de agir contra o de perder um atraso. AP, calibração e curvas top-k medem ranking e ajuste de probabilidade; sozinhas não respondem se a ação compensa.',
        'A resposta honesta muda a decisão. Um lift de 2,78× no topo de 10% não justifica uma fila de produção sem modelo de custo e piloto prospectivo. O projeto é útil porque diz isso antes de alguém construir a fila.',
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
          'A seleção usa origem móvel em 2017-07-01, 2017-10-01 e 2018-01-01. Cada modelo é ajustado com rótulos maduros três meses antes da origem e avaliado nos três meses seguintes. A precisão média seleciona a regressão logística, 0,122 contra 0,107 do boosting.',
          'O modelo final é reajustado no treino maduro completo e avaliado na amostra de abril–agosto. Versões anteriores foram avaliadas nos mesmos pedidos, então este não é um teste intocado. Os dois modelos são reportados ali como checagem de sensibilidade, não para re-selecionar. As métricas são ROC AUC e precisão média para ranking, Brier e um resumo de calibração para probabilidades, e precisão/recall/lift em 5%, 10% e 20% de capacidade.',
        ],
      },
      findings: {
        intro: [
          'A regressão logística alcança ROC AUC 0,723 (intervalo de 95%: 0,711–0,737) e AP 0,109 (0,099–0,121) contra a taxa base de 4,42%. O boosting alcança AUC 0,675 e AP 0,087. A diferença pareada em AP é +0,0223 (intervalo de 95%: +0,0127 a +0,0318), a favor da regressão logística nesta amostra.',
        ],
        bullets: [
          'Com 10% de capacidade, 395 dos 3.215 pedidos sinalizados atrasaram: precisão de 12,3%, recall de 27,8% e lift de 2,78×. As 500 reamostragens bootstrap dão intervalos de 95% de 11,1–13,4% para precisão, 25,7–29,9% para recall e 2,57–2,99× para lift.',
          'Com 5% de capacidade, a precisão é 14,6% e o recall é 16,5%. Com 20%, a precisão cai para 10,3% e o recall sobe para 46,7%.',
          'Uma baseline por estado do cliente captura 12,2% dos atrasos com 10% de capacidade, 5,4% de precisão e 1,22× de lift. A precisão de 12,3% do modelo é 2,3 vezes essa, embora ainda baixa em termos absolutos.',
          'O modelo subestima a taxa de atraso: previsão média de 3,38% contra 4,42% observados. O decil superior prevê 10,3% e observa 12,3%. A inclinação é 1,01 e o intercepto é +0,33.',
          'A AUC mensal vai de 0,64 a 0,80. O recall do decil superior cai para 11,7% em agosto. Nas três origens móveis, a AUC logística vai de 0,60 a 0,63 e a AP de 0,059 a 0,185, então a AUC de 0,723 é o caso favorável.',
          'A importância por permutação coloca promise_days em primeiro (queda de 0,043 em AP), seguido por customer_state (0,036) e pelo seno do mês (0,011).',
          'A regressão logística lidera na AP média das origens móveis e nesta amostra, mas o boosting fica um pouco à frente na origem mais recente (AP 0,188 contra 0,185). O intervalo pareado cobre a incerteza dentro da amostra. O desempenho em outro regime segue sem teste.',
        ],
        outro: [
          'Com a maior precisão observada, cerca de 15 em cada 100 pedidos sinalizados atrasaram. O valor operacional depende do custo e da eficácia da intervenção.',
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
              'O rendimento varia por mês e não há modelo de custo. Um piloto prospectivo fixaria a capacidade e a regra de decisão antes de comparar pedidos revisados e não revisados.',
          },
          {
            title: 'Não expor o score como probabilidade para o cliente',
            body:
              'O modelo subestima a taxa observada. Recalibre com entregas recentes e monitore a calibração ao longo do tempo antes de expor probabilidades.',
          },
          {
            title: 'Monitorar e retreinar conforme os rótulos amadurecem',
            body:
              'Um sistema de produção retreinaria mensalmente conforme os desfechos chegam, não congelaria a janela de treino em um corte. Acompanharia a taxa de atraso, a distribuição de prazos e a mistura de estados, porque cada uma se moveu no período observado.',
          },
          {
            title: 'Manter a pergunta operacional em primeiro lugar',
            body:
              'Prazo prometido e estado do cliente têm a maior importância por permutação. O estudo não estima o efeito de mudar o prazo prometido.',
          },
        ],
      },
      limitations: [
        'O sinal é modesto. AUC 0,723 e lift de 2,78× no decil superior não bastam para justificar implantação sem modelo de custo e piloto prospectivo.',
        'Há uma única amostra de teste e um regime em movimento. A AUC mensal vai de 0,64 a 0,80 e a das origens móveis logísticas de 0,60 a 0,63. Uma decisão de produção exige mais períodos de avaliação.',
        'Os intervalos percentis reportados usam 500 reamostragens bootstrap, o que limita a resolução nas caudas. A reamostragem é por pedido, não por cliente; pedidos repetidos do mesmo cliente não são agrupados.',
        'Os pedidos excluídos não são uma amostra aleatória. 2.965 pedidos não têm rótulo de atraso observável; a maioria está em trânsito ou cancelada no fim do conjunto. O modelo nada diz sobre se um pedido cancelado teria atrasado.',
        'O intervalo de treino custa dados. Treinar antes de 2018-01-01 evita a seleção por velocidade de entrega, mas descarta o período com a maior taxa de atraso, janeiro–março de 2018.',
        'Sem identificador de transportadora ou armazém. O conjunto para em vendedor e estado, então a causa operacional mais plausível do atraso não está no modelo.',
        'O rótulo é a promessa, não a expectativa do cliente. Um pedido pode atrasar contra uma promessa agressiva e ainda chegar quando o cliente esperava.',
        'Pedidos com vários vendedores são distintos de pedidos com vendedores em vários estados. 1.278 pedidos contêm itens de mais de um vendedor, mas apenas 509 dos 96.476 pedidos entregues têm vendedores em mais de um estado; só esses não têm um único estado de vendedor. A imputação os mantém na avaliação, mas enfraquece a geografia nesses 509.',
        'A importância dos atributos é associacional. Embaralhar promise_days quebra sua correlação com a dificuldade do corredor, então a queda não é o efeito causal de mudar a promessa.',
        'Não há modelo de custo. O conjunto não tem custo de intervenção, valor de reembolso ou margem. A abordagem por capacidade evita inventar um; uma implantação real compararia o custo de revisar um pedido com o custo de um atraso.',
        'O estudo é exploratório e não foi pré-especificado. A divisão e a regra de treino foram revisadas após uma primeira execução, cujo lift de 2,35× vinha de uma amostra de treino selecionada pela velocidade de entrega (decisão 0007); o desenho final foi moldado nestes dados.',
        'A amostra de teste foi reutilizada. Três versões anteriores versionadas tiveram AUC 0,724, 0,708 e 0,685 nos mesmos pedidos, e a codificação atual dos atributos foi adicionada depois de o resultado de 0,685 ser conhecido. A AUC na amostra subiu 0,038, enquanto a média das origens móveis subiu 0,007 (0,605 para 0,613), então 0,723 pode ser otimista.',
        'Contexto metodológico: a avaliação temporal e as métricas sensíveis a desbalanceamento seguem referências consolidadas — Hewamalage, Bergmeir e Bandara (2023, https://doi.org/10.1007/s10618-022-00894-5) sobre armadilhas em avaliação temporal e Davis e Goadrich (2006, https://doi.org/10.1145/1143844.1143874) sobre curvas precisão–recall versus ROC — citadas como enquadramento, não como validação deste modelo.',
      ],
      reproduction: {
        intro:
          'Os testes verificam os atributos de checkout, os pares cíclicos de mês e dia, as medidas ausentes para imputação e o intervalo de três meses no treino. Os relatórios versionados foram gerados com esse contrato via `tasks.py train`.',
        commands: [
          'uv run python tasks.py db-up',
          'uv run python tasks.py data',
          'uv run python tasks.py load',
          'uv run python tasks.py dbt-build --olist',
          'uv run python tasks.py train',
        ],
        note:
          'train escreve model_metrics.json, a tabela de importância por permutação e as figuras do relatório. O modelo treinado não é versionado.',
      },
      charts: {
        calibration: {
          title: 'Calibração na amostra temporal',
          subtitle: 'Previsto contra observado em dez faixas de score de 3.215 pedidos cada',
          note: 'model_metrics.json. A diagonal marca a calibração perfeita. A linha horizontal indica a taxa observada de 4,42%.',
          description:
            'Gráfico da taxa prevista e observada para os dois modelos. A regressão logística subestima atrasos nos oito decis de maior score.',
        },
        capacity: {
          title: 'Precisão por capacidade de revisão',
          subtitle: 'Revisando os 5%, 10% ou 20% de maior score dos 32.150 pedidos de teste; a linha tracejada é a taxa base de 4,42%',
          note: 'model_metrics.json. A tabela traz recall, lift e número de pedidos revisados em cada capacidade.',
          description:
            'A precisão com 5%, 10% e 20% de capacidade é 14,6%, 12,3% e 10,3%. A linha tracejada marca a taxa base de 4,42%. O recall sobe de 16,5% para 46,7%.',
        },
        stability: {
          title: 'Estabilidade ao longo do tempo',
          subtitle: 'Precisão média por origem móvel, e AUC mensal na amostra',
          note: 'model_metrics.json. As origens móveis treinam com rótulos maduros três meses antes e avaliam os três meses seguintes. Cada corte mostra a própria taxa de atraso da janela (3,37%, 8,69% e 12,89%) como terceira barra, em vez de uma única referência do holdout. A AUC mensal é dentro da amostra de abril–agosto.',
          description:
            'Uma aba compara a AP com a taxa de atraso de cada janela móvel. A outra exibe a AUC mensal, de 0,64 em julho a 0,80 em junho.',
        },
        importance: {
          title: 'O que o modelo está usando',
          subtitle: 'Queda na precisão média ao embaralhar um atributo bruto',
          note: 'feature_importance.csv. Embaralhar no nível bruto mantém uma categoria como um conceito. Os valores são associacionais, não efeitos causais.',
          description:
            'O prazo prometido tem a maior importância por permutação (0,043), seguido pelo estado do cliente (0,036) e pelo seno do mês (0,011).',
        },
      },
    },
    'voice-of-customer': {
      title: 'Modelagem de Tópicos de Reclamações e Análise Comparativa',
      deck:
        'Temas de entrega aparecem mais nas reclamações de nota baixa sobre pedidos atrasados. Temas de produto aparecem mais nas de pedidos que chegaram no prazo.',
      heroStats: [
        { value: '9.139', label: 'reclamações utilizáveis', note: 'Avaliações de 1–2 estrelas em pedidos entregues, com ao menos dois tokens após normalização.' },
        { value: '29,7%', label: 'das reclamações são de atrasados', note: 'Pedidos atrasados são 6,8% das entregas. O corpus é selecionado pelo desfecho.' },
        { value: '57,3% vs 24,8%', label: 'prazo + espera da entrega', note: 'Reclamações de atrasados contra pedidos no prazo. O tópico que mistura não recebimento e itens faltantes conta como misto.' },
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
        'Temas de entrega aparecem mais nas reclamações de pedidos atrasados. Temas de produto aparecem mais nas reclamações de pedidos no prazo. A comparação descreve quem escreveu uma avaliação de nota baixa.',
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
          'Em relação à semente 0, os ajustes nas sementes 1–4 têm índice de Rand ajustado médio de 0,192 e Jaccard médio de 0,344 nos principais termos. Os limites dos tópicos variam entre ajustes.',
        ],
      },
      findings: {
        intro: [
          'Cada tópico usa o total de reclamações do desfecho como denominador: 2.711 dos atrasados e 6.428 dos pontuais. As tabelas trazem diferenças em pontos percentuais e intervalos de 95% para duas proporções.',
        ],
        bullets: [
          'O tema de prazo e não entrega concentra 46,8% contra 13,6% das reclamações de atrasados e de pedidos no prazo, respectivamente.',
          'O tema de qualidade e reembolso concentra 16,3% contra 4,6% das reclamações de pedidos no prazo e de atrasados, respectivamente.',
          'Prazo e espera da entrega somam 57,3% das reclamações de atrasados e 24,8% das de pedidos no prazo. Produto soma 47,9% das reclamações de pedidos no prazo e 7,7% das de atrasados. O agrupamento é um resumo do analista, não uma saída do modelo.',
          'Um tópico mistura não recebimento total e itens faltantes (23,6% das reclamações de atrasados, 18,5% das de pedidos no prazo) e por isso fica no grupo misto. Contado como entrega, o resultado é 80,9% contra 43,3%; contado como produto, produto fica em 31,3% contra 66,4%. Os níveis dependem dessa escolha; a direção, não.',
          'O tópico de espera e transportadora não difere com clareza entre os desfechos: 10,4% das reclamações de atrasados e 11,2% das de pedidos no prazo (−0,8 pp, intervalo de 95%: −2,2 a +0,6). O contraste de entrega vem do tópico de prazo e não entrega.',
          'Somar os pesos de todos os tópicos mantém a direção. Prazo e espera da entrega concentram 51,0% contra 26,4% do peso de atrasados e pontuais. Produto concentra 12,8% contra 43,2%.',
          'Com quatro tópicos, prazo e espera da entrega somam 61,5% contra 31,9% das reclamações de atrasados e pontuais. Produto soma 6,2% contra 42,0%. O tópico de recebimento e itens faltantes segue em um grupo separado.',
          'A coerência UMass é maior com k=5 na semente 0 e k=4 na média de três sementes. Seis tópicos foram mantidos para interpretação. Com quatro tópicos, qualidade e devoluções ficam juntas.',
          'A auditoria de 30 reclamações pertence ao ajuste anterior, e sua amostra não é reproduzível de forma independente. O novo ajuste passou por uma revisão dos principais termos, sem nova auditoria humana dos comentários.',
          'O maior peso de tópico fica abaixo de 0,5 em 24,8% das reclamações, e 32,0% têm um segundo peso de pelo menos 0,3. A entropia normalizada média é 0,532.',
        ],
        outro: [
          'As palavras são evidência do que cada tópico trata, não uma explicação causal. “Correios” aparece no tópico de espera e transportadora, mas o conjunto não tem identificador de transportadora, então o tópico não estabelece quem causou o atraso.',
        ],
      },
      implications: {
        intro: [
          'O contraste sugere fluxos distintos para reclamações de produto e entrega. Queixas mistas podem exigir as duas equipes.',
        ],
        items: [
          {
            title: 'Usar o tema da reclamação na triagem',
            body:
              'Use o texto para identificar a equipe relevante na triagem manual. O desfecho da entrega e a nota não bastam para saber o que ocorreu.',
          },
          {
            title: 'Reportar reclamações por pedido entregue, dentro do desfecho',
            body:
              'A taxa de avaliação muda com o desfecho: 57,6% dos pedidos atrasados têm comentário contra 39,1% dos no prazo, e 42,0% têm comentário de nota baixa contra 7,2%. Uma contagem bruta de reclamações sem esse denominador não é um KPI de satisfação.',
          },
          {
            title: 'Codificar uma amostra à mão antes do uso operacional',
            body:
              'Os seis tópicos são um resumo derivado com rótulos subjetivos. Antes do uso operacional, rode uma auditoria humana formal: sorteie uma amostra estratificada entre tópicos e desfechos, escreva um livro de códigos explícito separando “entrega atrasada”, “não recebimento total” e “itens faltantes”, use ao menos dois codificadores às cegas e reporte a concordância entre anotadores.',
          },
          {
            title: 'Acompanhar as reclamações sobre produto',
            body:
              'Tópicos de produto somam 47,9% das reclamações escritas de nota baixa de pedidos no prazo. Cumprir a promessa é apenas parte da experiência.',
          },
        ],
      },
      limitations: [
        'Nenhuma afirmação causal. Um tópico ser mais comum entre reclamações de atrasados é uma associação entre um desfecho de entrega e o assunto da reclamação. O corpus selecionado torna até a associação descritiva de quem reclama.',
        'Nenhuma afirmação sobre todos os clientes. Comentários escritos são um subconjunto fortemente selecionado: 57,57% dos pedidos atrasados e 39,07% dos pontuais têm um, e os comentários de nota baixa são ainda mais selecionados pelo desfecho e por quem escolheu escrever. Nada aqui estima a mistura de reclamações da maioria silenciosa.',
        'Nenhuma afirmação sobre experiência positiva. Só avaliações de 1–2 estrelas são modeladas. A análise diz do que reclamaram os insatisfeitos, não o que os satisfeitos valorizaram.',
        'Tópicos são uma simplificação: seis tópicos, atribuição dura, saco de palavras, rótulos subjetivos e categorias sobrepostas. A checagem de estabilidade mostra que a partição exata não é estável. O contraste amplo se mantém com quatro tópicos e com os pesos completos; as participações dos grupos não foram medidas entre sementes.',
        'A atribuição rígida dá um rótulo a cada reclamação. Em 24,8% dos casos, nenhum tópico recebe peso de pelo menos 0,5.',
        'Outros valores de k produziriam uma partição diferente, mas não necessariamente errada. k=4 preserva o contraste principal com fronteiras mais grossas.',
        'Um marketplace e um período: Olist, setembro de 2016 a outubro de 2018. O vocabulário e a operação de entrega são específicos.',
        'O rótulo é a promessa, não o scan da transportadora. is_late significa que a data de entrega é posterior à data prometida. Não há transportadora, rota ou armazém, então “espera ou problema com transportadora” não pode ser atribuído a um responsável.',
        'A revisão dos principais termos verifica a interpretação dos rótulos. Ela não estabelece a precisão em reclamações individuais.',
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
          'uv run python tasks.py dbt-build --olist',
          'uv run python tasks.py topics',
          'uv run python tasks.py test',
        ],
        note:
          'topics escreve review_scope.json, topic_prevalence.csv, topic_groups.csv, topic_groups_k4.csv, topic_selection.csv e as figuras. Ele falha se uma atualização de biblioteca reordenar os âncoras dos tópicos, em vez de renomeá-los em silêncio.',
      },
      charts: {
        groups: {
          title: 'A mistura de reclamações dentro de cada desfecho',
          subtitle: 'Participação de reclamações de atrasados e no prazo em três temas agrupados à mão',
          note: 'topic_groups.csv. Os rótulos foram definidos pelos termos mais relevantes. O grupo misto reúne temas que não cabem claramente em entrega ou produto.',
          description:
            'Barras agrupadas de prazo e espera da entrega (57,3% contra 24,8%), produto (7,7% contra 47,9%) e temas mistos ou gerais (35,0% contra 27,3%) nas reclamações de atrasados e pontuais.',
        },
        topics: {
          title: 'Cada tópico, atrasados contra no prazo',
          subtitle: 'Participação das reclamações em cada desfecho; a linha é a diferença',
          note: 'topic_prevalence.csv. A tabela traz intervalos de 95% para duas proporções. Benjamini–Hochberg ajusta os seis testes de tópico.',
          description:
            'Gráfico de halteres que compara a participação de cada tópico por desfecho, em ordem de diferença entre atrasados e pontuais.',
        },
        coherence: {
          title: 'Por que seis tópicos',
          subtitle: 'Coerência UMass por número de tópicos, semente 0 contra a média das sementes 0–2',
          note: 'topic_selection.csv. O ajuste de seis tópicos separa qualidade e devoluções.',
          description:
            'A coerência atinge o máximo com k=5 na semente 0 e k=4 na média das sementes. Uma linha vertical marca o ajuste de seis tópicos.',
        },
        mixed: {
          title: 'Muitas reclamações são mistas',
          subtitle: 'Quanto peso o maior tópico carrega',
          note: 'review_scope.json. A entropia normalizada média é 0,532 numa escala de 0 a 1.',
          description:
            'Das reclamações, 24,8% não têm tópico com peso de pelo menos 0,5 e 32,0% têm um segundo peso de pelo menos 0,3.',
        },
      },
    },
    'route-or-period': {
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
          'uv run python tasks.py dbt-build --olist',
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
      title: 'O Focus supera uma regra ingênua?',
      deck:
        'O Banco Central do Brasil publica a pesquisa Focus, uma mediana das previsões de analistas de mercado para a inflação anual. Este estudo avalia essa mediana, ano a ano, contra duas regras que não precisam de pesquisa. As regras de avaliação foram fixadas no repositório antes de qualquer erro ser calculado.',
      heroStats: [
        { value: '24', label: 'anos-calendário avaliados', note: 'IPCA de 2002 a 2025, composto a partir da série mensal. Uma sensibilidade acrescenta 2001; 2000 não tem referência.' },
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
        'O início em 2002 é herdado de uma nota exploratória, não de uma hipótese fixada de antemão. O resultado principal diz isso, e 2000 a 2025 é reportado como sensibilidade. Essa sensibilidade avalia 25 alvos, não 26. A série do IPCA carregada começa em janeiro de 2000, então as duas referências faltam nas quatro origens de 2000 e esse ano sai da conta.',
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
          note: 'Uma das 32 células nos quatro cenários passa da linha de Holm (sem 2015 e 2021, outubro contra o ano anterior, Holm 0,049); nenhuma célula do resultado principal passa. “2000 a 2025” tem 25 alvos porque 2000 não tem referência: a série do IPCA carregada começa em janeiro de 2000.',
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
      title: 'A alavancagem previu a queda da cobertura de juros?',
      deck:
        'As empresas listadas no Brasil entregam demonstrações anuais ao regulador do mercado de capitais, a CVM. Este estudo pergunta se a cobertura de juros caiu mais entre os exercícios de 2020 e 2025 nas empresas muito alavancadas em 2020. Os grupos, o teste e a regra de decisão foram fixados antes de qualquer cobertura ser calculada.',
      heroStats: [
        { value: '235', label: 'empresas no painel', note: 'Não financeiras, com demonstração consolidada em 2020 e 2025 e cobertura definida nos dois anos. 139 de 374 saem do painel: 127 não têm demonstração em um dos anos ou em ambos e 12 têm nos dois sem cobertura definida em ambos; a tabela de atrito mostra os quatro estágios por grupo de alavancagem inicial.' },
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
        'Atrito: 374 empresas não financeiras têm demonstração, 247 têm nos dois anos e 235 também têm cobertura definida nos dois. 139 de 374 saem do painel: 127 não têm demonstração em um dos dois anos ou em ambos e 12 têm nos dois sem cobertura definida em ambos. Por grupo de alavancagem inicial, as 374 se dividem em 107 baixa, 94 média, 96 alta e 77 sem alavancagem inicial definida; os quatro estágios de atrito por grupo estão no gráfico abaixo. É um limite de sobrevivência.',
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
        'Sobrevivência. 139 de 374 empresas não financeiras com demonstração saem do painel: 127 não têm demonstração em um dos dois anos ou em ambos e 12 têm nos dois sem cobertura definida em ambos. Empresas que saíram da bolsa, se reestruturaram ou deixaram de entregar não estão no painel. Se a ausência variar com a alavancagem, o painel sobrevivente pode ser enviesado em qualquer direção; as contagens de atrito mostram o tamanho e não conseguem repará-lo.',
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
          'uv run python projects/06-cvm-leverage/scripts/export_input.py data/cvm/cvm_input.json',
          'uv run python projects/06-cvm-leverage/scripts/analyse.py data/cvm/cvm_input.json',
          'uv run python tasks.py web-export',
        ],
        note:
          'export_input.py lê o mart testado no contrato de entrada; as colunas estão documentadas no módulo cvm_leverage.estimate. O relatório está versionado em projects/06-cvm-leverage/reports/cvm_leverage.json. Os dados da CVM são abertos (ODbL), exigem atribuição e não são versionados.',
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
          'A matriz de 7 cenários não é um veredito único: o cenário SaaS padrão (1) é NO-GO, o cenário 2 (extração JSON air-gap/LGPD) é GO, lote em alto volume e a cascata em 2 níveis são CONDICIONAIS, e multi-agente em 3 etapas e chatbots abertos são NO-GO. No cenário 7, abaixo do ponto de equilíbrio, n8n + API em nuvem é GO e um SLM customizado é apenas condicional: exige air-gap, roteamento auditado ou volume acima do equilíbrio. JSON Schema estrito atinge 30/30 saídas válidas contra 18/30 no json_object irrestrito; as suítes defensivas seguem não medidas e No-Go.',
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
            'Tabela de 7 cenários: VarejoSul SaaS padrão (No-Go), Extração JSON Air-Gap LGPD (Go), Triagem em Lote Alto Volume (Condicional), Multi-Agente 3 Etapas (No-Go), Chatbot Interativo Multiusuário (No-Go), Multi-Especialista vs Cascata em 2 Níveis (Condicional) e SLM Customizado vs n8n + API em Nuvem (Go para n8n + API em Nuvem; condicional para o SLM customizado).',
        },
      },
    },
  },
  footer: {
    licence: 'Código MIT · Dados CC BY-NC-SA 4.0',
  },
  common: {
    sourceLabel: 'Fonte',
    limitationLabel: 'O que isto não pode dizer',
    openSource: 'Ver o repositório',
  },
}
