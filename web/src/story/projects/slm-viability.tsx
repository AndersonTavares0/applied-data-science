import { useState } from 'react'
import { p09 } from '../../data/p09'
import { SLM_CONSTANTS } from '../../lib/slmDecision'
import { Dumbbell, HLine, Line, Lines, Plot, Reading, Slider, Split, Text, VLine, below, tone, useFig, type Tone } from '../figures/kit'
import type { Both, FigDef, Story, StoryModule } from '../types'

const TCO = 'projects/09-slm-viability/src/slm_viability/tco.py'
const ANALYZE = 'projects/09-slm-viability/scripts/analyze.py'

const ops = p09.varejosul_ops
// The three parts of the monthly cost of the local machine, derived from p09.json simulator_assumptions.
const LABOR = SLM_CONSTANTS.opsHoursPerMonthBase * SLM_CONSTANTS.opsRateUsdPerHr
const HARDWARE = SLM_CONSTANTS.capexMonthlyUsd
const POWER = ops.local_edge_4h_usd - LABOR - HARDWARE
const parts: { value: number; name: Both; c: Tone }[] = [
  { value: LABOR, name: { pt: 'cuidar da máquina', en: 'looking after the machine' }, c: 'mark' },
  { value: HARDWARE, name: { pt: 'comprar a máquina', en: 'buying the machine' }, c: 'ctx' },
  { value: POWER, name: { pt: 'energia', en: 'electricity' }, c: 'line' },
]

function Costs() {
  const { p, n } = useFig()
  const money = (value: number) => `$${n(value, 2)}`
  return (
    <div className="p9-costs" role="img" aria-label={p(`GPU própria: ${money(LABOR)} de manutenção, ${money(HARDWARE)} da máquina e ${money(POWER)} de energia, ${money(ops.local_edge_4h_usd)} por mês. API: ${money(ops.gemini_flash_lite_usd)}.`, `Own GPU: ${money(LABOR)} of upkeep, ${money(HARDWARE)} for the machine and ${money(POWER)} of electricity, ${money(ops.local_edge_4h_usd)} a month. API: ${money(ops.gemini_flash_lite_usd)}.`)}>
      <p className="s-sub">{p('GPU própria', 'Own GPU')} <strong>{money(ops.local_edge_4h_usd)}</strong></p>
      <div className="p9-bar">{parts.map((part, i) => <i key={part.c} className="s-growx" style={{ animationDelay: `${i * 200}ms`,  flex: `${part.value} 1 0`, background: tone(part.c) }} />)}</div>
      <div className="s-legend">
        {parts.map((part) => (
          <span key={part.c}><i style={{ background: tone(part.c) }} /><span><b className="s-b">{money(part.value)}</b> {p(part.name.pt, part.name.en)}</span></span>
        ))}
      </div>
      <p className="s-sub" style={{ marginTop: 20 }}>{p('API mais barata', 'Cheapest API')} <strong>{money(ops.gemini_flash_lite_usd)}</strong></p>
      <div className="p9-bar"><i className="s-growx" style={{ width: `${(ops.gemini_flash_lite_usd / ops.local_edge_4h_usd) * 100}%`, background: tone('sel') }} /></div>
    </div>
  )
}

const LIMIT = ops.daemon_ceiling_m_tokens
const TOP = 160
const API = SLM_CONSTANTS.blendedGeminiPerMUsd
const FIXED_BASE = SLM_CONSTANTS.capexMonthlyUsd + SLM_CONSTANTS.idlePowerMonthlyUsd
const OPS_RATE = SLM_CONSTANTS.opsRateUsdPerHr
const ACTIVE_POWER_PER_M =
  (((SLM_CONSTANTS.loadWatts - SLM_CONSTANTS.idleWatts) * (SLM_CONSTANTS.hoursPerMonth / 1000)) *
    SLM_CONSTANTS.electricityUsdPerKwh) /
  SLM_CONSTANTS.physicalCapacityMTokens
/** Single-node monthly cost curve matching tco.py / slmDecision.ts below the daemon ceiling. */
const gpuCost = (volume: number, hours: number) => FIXED_BASE + OPS_RATE * hours + ACTIVE_POWER_PER_M * volume

function Crossing() {
  const { p, n } = useFig()
  const [volume, setVolume] = useState(ops.volume_m_tokens)
  const [hours, setHours] = useState(SLM_CONSTANTS.opsHoursPerMonthBase)
  const X = (v: number) => (v / LIMIT) * 100
  const Y = (v: number) => 100 - (v / TOP) * 100
  const meet = (FIXED_BASE + OPS_RATE * hours) / (API - ACTIVE_POWER_PER_M)
  const crosses = meet <= LIMIT
  const usage = `${n(volume, volume % 1 ? 2 : 0)} ${volume <= 1 ? p('milhão', 'million') : p('milhões', 'million')}`
  return (
    <Split
      side={
        <>
          <Slider label={<>{p('Uso por mês:', 'Use per month:')} <strong>{usage} {p('de tokens', 'tokens')}</strong></>} text={`${usage} ${p('de tokens', 'tokens')}`} min={1} max={LIMIT} step={0.25} value={volume} onChange={setVolume} />
          <Slider label={<>{p('Manutenção:', 'Upkeep:')} <strong>{hours} h {p('por mês', 'a month')}</strong></>} text={p(`${hours} horas por mês`, `${hours} hours a month`)} min={0} max={8} step={1} value={hours} onChange={setHours} />
          <Reading>
            {p('A API custaria ', 'The API would cost ')}<strong>${n(API * volume, 2)}</strong>{p(' e a GPU, ', ' and the GPU ')}<strong>${n(gpuCost(volume, hours), 2)}</strong>.{' '}
            {crosses
              ? p(`As duas empatam em cerca de ${n(meet)} milhões de tokens por mês.`, `They break even at about ${n(meet)} million tokens a month.`)
              : p('Com essa manutenção, a GPU não alcança a API nem no limite da placa.', 'With this upkeep, the GPU never catches the API, even at the limit of the card.')}
          </Reading>
        </>
      }
    >
      <Plot h={300} pad={[8, 66, 30, 44]} label={p('Custo por mês da API mais barata e da GPU própria conforme o volume de uso.', 'Monthly cost of the cheapest API and of the GPU, by volume of use.')}>
        {[0, 50, 100, 150].map((v) => (
          <div key={v}>
            <HLine y={Y(v)} strong={v === 0} />
            <Text x="-8px" y={Y(v)} at="r" soft>${v}</Text>
          </div>
        ))}
        <VLine x={X(volume)} dash />
        <Lines>
          <Line pts={[[0, Y(0)], [100, Y(API * LIMIT)]]} c="sel" w={3} />
          <Line pts={[[0, Y(gpuCost(0, hours))], [100, Y(gpuCost(LIMIT, hours))]]} c="mark" w={3} />
        </Lines>
        <i className="p9-here" style={{ left: `${X(volume)}%`, top: `${Y(gpuCost(volume, hours))}%`, background: tone('mark') }} />
        <i className="p9-here" style={{ left: `${X(volume)}%`, top: `${Y(API * volume)}%`, background: tone('sel') }} />
        {crosses ? (
          <>
            <i className="p9-meet" style={{ left: `${X(meet)}%`, top: `${Y(API * meet)}%` }} />
            <Text x={X(meet)} y={Y(API * meet)} v="b" strong style={{ marginTop: -14 }}><span className="s-halo">{p('empate', 'break-even')}</span></Text>
          </>
        ) : null}
        <Text x={below(10)} y={Y(gpuCost(LIMIT, hours))} at="l" strong>{p('GPU', 'Own')}<br />{p('própria', 'GPU')}</Text>
        <Text x={below(10)} y={Y(API * LIMIT)} at="l" strong>{p('API mais', 'Cheapest')}<br />{p('barata', 'API')}</Text>
        {[0, 100, 200, 300].map((v) => <Text key={v} x={X(v)} y={below(9)} v="t" soft>{v}{v === 300 ? p(' mi', ' M') : ''}</Text>)}
      </Plot>
    </Split>
  )
}

const apis = [
  { name: 'Gemini 2.5 Flash-Lite', free: p09.breakeven_m_tokens.gemini_0h, kept: p09.breakeven_m_tokens.gemini_4h, cost: ops.gemini_flash_lite_usd },
  { name: 'Claude Haiku', free: p09.breakeven_m_tokens.claude_0h, kept: p09.breakeven_m_tokens.claude_4h, cost: ops.claude_haiku_55_usd },
  { name: 'GPT-4o mini', free: p09.breakeven_m_tokens.gpt4o_mini_0h, kept: p09.breakeven_m_tokens.gpt4o_mini_4h, cost: ops.gpt_4o_mini_usd },
  { name: 'GPT-5.4 mini', free: p09.breakeven_m_tokens.gpt54_mini_0h, kept: p09.breakeven_m_tokens.gpt54_mini_4h, cost: ops.gpt_54_mini_usd },
]

function BreakEven() {
  const { p } = useFig()
  return (
    <Dumbbell
      max={760}
      ticks={[0, 200, 400, 600]}
      unit={p(' mi', ' M')}
      nameWidth={150}
      rowHeight={30}
      limit={{ value: ops.daemon_ceiling_m_tokens, text: p('limite de uma placa: 330', 'limit of one card: 330') }}
      legend={[[p('Sem manutenção', 'No upkeep'), 'ctx'], [p('Com 4 h por mês', 'With 4 h a month'), 'mark']]}
      label={p('Volume mensal em que a GPU empata com cada API. Com quatro horas de manutenção: 668 milhões contra o Gemini, 587 contra o Claude Haiku, 415 contra o GPT-4o mini e 61 contra o GPT-5.4 mini. Uma placa atende até 330.', 'Monthly volume at which the GPU breaks even with each API. With four hours of upkeep: 668 million against Gemini, 587 against Claude Haiku, 415 against GPT-4o mini and 61 against GPT-5.4 mini. One card handles up to 330.')}
      rows={apis.map((api) => ({ name: api.name, from: api.free, to: api.kept }))}
    />
  )
}

const tasks: { name: Both; why: Both; where: Both; kind: 'local' | 'cloud' | 'avoid' }[] = [
  { name: { pt: 'Ler documentos que não podem sair da empresa', en: 'Read documents that cannot leave the company' }, why: { pt: '30 de 30 no formato pedido; conteúdo não conferido', en: '30 of 30 in the requested format; content not checked' }, where: { pt: 'Local', en: 'Local' }, kind: 'local' },
  { name: { pt: 'Classificar 15 mil chamados por mês', en: 'Sort 15 thousand tickets a month' }, why: { pt: '$3,30 contra $83,57 por mês', en: '$3.30 against $83.57 a month' }, where: { pt: 'Nuvem', en: 'Cloud' }, kind: 'cloud' },
  { name: { pt: 'Conversar com 5 clientes ao mesmo tempo', en: 'Chat with 5 customers at once' }, why: { pt: 'espera estimada de 40 s no local; o limite era 4 s', en: 'estimated wait of 40 s locally; the limit was 4 s' }, where: { pt: 'Nuvem', en: 'Cloud' }, kind: 'cloud' },
  { name: { pt: 'Encadear três agentes de IA', en: 'Chain three AI agents' }, why: { pt: 'só 22% chegariam ao fim sem erro de formato, no modo mais simples', en: 'only 22% would finish without a format error, in the simplest mode' }, where: { pt: 'Evitar', en: 'Avoid' }, kind: 'avoid' },
]

function Tasks() {
  const { lang } = useFig()
  return (
    <dl className="p9-tasks">
      {tasks.map((task) => (
        <div key={task.name.en}>
          <dt>{task.name[lang]}<span>{task.why[lang]}</span></dt>
          <dd className={`p9-${task.kind}`}>{task.where[lang]}</dd>
        </div>
      ))}
    </dl>
  )
}

const figures: FigDef[] = [
  {
    title: { pt: 'Custo por mês, em dólares', en: 'Cost per month, in dollars' },
    sub: { pt: 'Cenário hipotético de 15 mil atendimentos por mês (tarifas de dez/2026)', en: 'Hypothetical scenario of 15 thousand tickets a month (Dec 2026 rates)' },
    Body: Costs,
    code: TCO,
    table: ({ p, n }) => ({
      head: [p('Opção', 'Option'), p('Custo por mês', 'Cost per month')],
      rows: [
        [p('GPU, com 4 h de manutenção', 'GPU, with 4 h of upkeep'), `$${n(ops.local_edge_4h_usd, 2)}`],
        [p('GPU, sem manutenção', 'GPU, no upkeep'), `$${n(ops.local_edge_0h_usd, 2)}`],
        ...apis.map((api) => [api.name, `$${n(api.cost, 2)}`]),
      ],
    }),
  },
  {
    title: { pt: 'Custo por mês conforme o uso', en: 'Cost per month by use' },
    sub: { pt: 'Cenário simulado: API mais barata contra a GPU própria', en: 'Simulated scenario: cheapest API against your own GPU' },
    note: { pt: 'O eixo termina no limite de uma placa. Reta ajustada aos valores do estudo.', en: 'The axis ends at the limit of one card. Straight line fitted to the values of the study.' },
    Body: Crossing,
    wide: true,
    split: true,
    code: TCO,
    table: ({ p, n }) => ({
      head: [p('Milhões de tokens por mês', 'Million tokens a month'), p('GPU, sem manutenção', 'GPU, no upkeep'), p('GPU, com 4 h', 'GPU, with 4 h'), p('API mais barata', 'Cheapest API'), p('API mais cara', 'Dearest API')],
      rows: p09.tco_curve.filter((row) => row.volume_m_tokens <= LIMIT).map((row) => [n(row.volume_m_tokens, row.volume_m_tokens % 1 ? 2 : 0), ...[row.local_edge_0h_usd, row.local_edge_4h_usd, row.gemini_flash_lite_usd, row.gpt_54_mini_usd].map((v) => `$${n(v, 2)}`)]),
    }),
  },
  {
    title: { pt: 'A partir de quanto uso a GPU empata', en: 'How much use it takes for the GPU to break even' },
    sub: { pt: 'Cenário modelado, em milhões de tokens por mês', en: 'Modelled scenario, in million tokens a month' },
    Body: BreakEven,
    code: TCO,
    table: ({ p, n }) => ({
      head: [p('API', 'API'), p('Custo no caso estudado', 'Cost in this case'), p('Empate sem manutenção', 'Break-even, no upkeep'), p('Empate com 4 h', 'Break-even with 4 h'), p('Cabe em uma placa?', 'Fits one card?')],
      rows: apis.map((api) => [api.name, `$${n(api.cost, 2)}`, `${n(api.free)} ${p('mi', 'M')}`, `${n(api.kept)} ${p('mi', 'M')}`, api.kept <= ops.daemon_ceiling_m_tokens ? p('Sim', 'Yes') : p('Não', 'No')]),
    }),
  },
  {
    title: { pt: 'Onde eu rodaria cada tarefa', en: 'Where I would run each task' },
    sub: { pt: 'Com uma placa de 4 GB', en: 'With a 4 GB card' },
    Body: Tasks,
    code: ANALYZE,
  },
]

const pt: Story = {
  question: 'Vale mais a pena ter uma GPU ou pagar uma API de IA?',
  answer:
    'Pagar a API, para o caso que montei. Ela custa $3,30 por mês e a GPU própria, $83,57. Nesse volume, eu só usaria a GPU se os dados não pudessem sair da empresa.',
  data: 'Medições em uma GTX 1050 Ti e tarifas de 2026',
  tools: 'Python, dbt, Monte Carlo',
  context: [
    'Rodar um modelo de linguagem na própria máquina costuma ser vendido como mais barato e mais seguro que pagar uma API. Quis fazer a conta inteira, do jeito que um gestor precisaria para decidir.',
    'Parti de medições minhas em uma GTX 1050 Ti, uma placa simples de 4 GB, e de um caso hipotético: uma empresa de varejo com 15 mil atendimentos por mês. As medições são reais; a empresa, não.',
  ],
  steps: [
    {
      question: 'Quanto custa cada uma?',
      text: [
        'Montei o caso de uma loja com 15 mil atendimentos por mês, o que dá 21,75 milhões de tokens. Token é um pedaço de palavra, e a API cobra por eles.',
        'É fácil contar só a energia da placa. Mas alguém precisa atualizar, vigiar e consertar a máquina. Com quatro horas mensais, isso é 84% do custo.',
      ],
      found: 'Nesse volume, a API custa 25 vezes menos, e quase todo o custo da GPU é gente.',
      how: [
        'Cada atendimento usa 1.200 tokens de entrada e 250 de saída. Vezes 15 mil, 21,75 milhões por mês.',
        'API mais barata: $0,10 por milhão de entrada e $0,40 de saída. Pesando os dois, $0,152 por milhão, ou $3,30 no mês.',
        'Máquina: $270 divididos por 36 meses, ou $7,50.',
        'Energia: 40 watts ligada o mês inteiro mais o extra de quando trabalha, a $0,19 por kWh. Dá $6,07.',
        'Manutenção: 4 horas a $17,50, ou $70. Total: $83,57.',
      ],
      notes: [
        { title: 'O que foi medido e o que é suposição', text: 'Velocidade e memória foram medidas na placa. A empresa é hipotética, os preços são de dezembro de 2026 e a energia é estimada pela potência.' },
        { title: 'E se os preços mudarem', text: 'Simulei 10 mil combinações de preço de API, energia e horas de manutenção. Nesse volume, a API ganhou em todas.' },
        { title: 'Quatro horas é muito?', text: 'É uma hora por semana para atualizar o sistema, ver se caiu e trocar o modelo. Sem nenhuma, a GPU custaria $13,57, ainda quatro vezes a API.' },
        { title: 'Por que a placa fica quase parada', text: 'Esse volume usa menos de 5% da capacidade dela. Você paga por uma máquina inteira e usa um pedaço.' },
      ],
      code: 'monthlyCost',
    },
    {
      question: 'Com mais uso, a GPU compensa?',
      text: [
        'A GPU custa quase o mesmo parada ou trabalhando. A API cobra por uso. Em algum volume as duas se encontram, e a partir dali a GPU ganha.',
        'Mova os controles. Com quatro horas de manutenção, o encontro não acontece nem no limite da placa. Sem manutenção nenhuma, acontece em 104 milhões de tokens, quase cinco vezes o uso da loja.',
      ],
      found: 'O que decide é a manutenção, mais que o volume.',
      how: [
        'Somei o que não muda com o uso: máquina, energia parada e manutenção. São $82,97 por mês.',
        'Calculei quanto cada milhão de tokens economiza: $0,152 da API menos $0,028 de energia extra, ou $0,124.',
        'Dividi: $82,97 ÷ $0,124 = 668 milhões de tokens por mês para empatar.',
        'Comparei com o limite da placa, 330 milhões. Não chega lá.',
        'Sem manutenção, o fixo cai para $12,97, e o empate, para 104 milhões.',
      ],
      notes: [
        { title: 'De onde vem o limite', text: 'É o que a placa processa em um mês trabalhando 70% do tempo. Acima disso, seria preciso comprar outra.' },
        { title: 'Por que as linhas são retas', text: 'O preço da API é por token e a energia extra cresce com o uso. O resto do custo da GPU é fixo.' },
        { title: 'E com duas máquinas', text: 'A máquina e a energia parada dobram, a energia de uso acompanha o volume e a manutenção cresce pela metade. Com 500 milhões de tokens, seriam $144,71 contra $75,86 da API. É projeção, não medição.' },
        { title: 'O número que mais importa', text: 'Cada hora de manutenção por mês empurra o empate em cerca de 141 milhões de tokens. Errar essa estimativa muda a decisão.' },
      ],
      code: 'breakeven',
    },
    {
      question: 'E se a API for mais cara?',
      text: [
        'Comparei com quatro APIs. Cada linha liga dois volumes: à esquerda, o empate sem manutenção; à direita, com quatro horas por mês.',
        'Só contra a mais cara, o GPT-5.4 mini, o empate com manutenção cabe em uma placa: 61 milhões de tokens, quase três vezes o uso da loja. Nas outras três, ele fica além do limite.',
      ],
      found: 'Só contra a API mais cara a GPU própria se paga com uma placa.',
      how: [
        'Juntei o preço de entrada e de saída de cada API na mesma proporção dos atendimentos: 83% de entrada e 17% de saída.',
        'Deu, por milhão de tokens: $0,15, $0,17, $0,23 e $1,40.',
        'Refiz a divisão do passo anterior para cada uma, com e sem manutenção.',
        'Marquei o limite de uma placa, para separar o empate possível do que só existe na conta.',
      ],
      notes: [
        { title: 'Como ler', text: 'À direita da linha tracejada, uma placa não dá conta do volume. Um empate ali existe na conta, mas não na prática com uma máquina só.' },
        { title: 'Por que a diferença é tão grande', text: 'O GPT-5.4 mini cobra nove vezes o que o Gemini Flash-Lite cobra. Quanto mais cara a API, mais cedo a GPU se paga.' },
        { title: 'Mas a comparação é justa?', text: 'Não totalmente. A API mais cara costuma responder melhor que um modelo de 2 bilhões de parâmetros em uma placa de 4 GB. Trocar uma pela outra pode custar qualidade.' },
      ],
    },
    {
      question: 'Quando eu usaria a GPU mesmo assim?',
      text: [
        'Quando o dado não pode sair da empresa, por contrato ou por lei, a API deixa de ser opção. Aí a pergunta vira outra: o modelo pequeno dá conta?',
        'Em um teste de 30 extrações de documentos, todas saíram no formato pedido. Não conferi se o conteúdo estava certo, e faria isso antes de usar. Para conversar com vários clientes juntos, não serve: a espera estimada é de 40 segundos.',
      ],
      found: 'Eu usaria a GPU só para ler documentos, um por vez.',
      how: [
        'Listei sete situações e escrevi um critério de decisão para cada uma. Aqui estão as quatro mais úteis.',
        'Para extração, obriguei o modelo a seguir um formato fixo. Sem essa obrigação, 18 de 30 respostas saíram certas; com ela, 30 de 30.',
        'Para o chat, multipliquei o tempo de uma resposta, 8 segundos, por cinco pessoas: 40 segundos.',
        'Para agentes em sequência, usei a taxa sem obrigação de formato: 0,6 × 0,6 × 0,6 = 0,216, ou 22%.',
      ],
      notes: [
        { title: 'Quanto valem 30 respostas', text: 'É um conjunto fixo, com um modelo e um tipo de pergunta. A taxa real de formato certo pode ser de 89% para cima.' },
        { title: 'Formato não é conteúdo', text: 'A resposta pode vir com todos os campos no lugar e o valor errado. Medir isso exigiria alguém conferindo documento por documento.' },
        { title: 'Por que não encadear agentes', text: 'Três modelos na memória não caberiam na placa. E cada passo depende do anterior, então os erros se multiplicam. Com chamada nativa de ferramentas, em outro teste, 18 de 18 deram certo; o problema da memória continua.' },
        { title: 'O que não avaliei', text: 'A segurança dos modelos. Os testes estão preparados, mas não rodaram, e por isso não recomendo um chat aberto ao público.' },
      ],
    },
  ],
  conclusion: 'Para uma empresa desse porte, a API sai mais barata e dá menos trabalho. A GPU se justifica pela privacidade, não pelo preço.',
  would: [
    'Começaria pela API e deixaria a GPU para documentos que não podem sair de casa.',
    'Antes de comprar a placa, perguntaria quem vai cuidar dela.',
  ],
  change: 'Uma empresa que já tenha alguém cuidando de servidores, com horas sobrando. Aí a manutenção quase não pesa, e o empate cai para perto de 104 milhões de tokens.',
  limits: [
    'A empresa é hipotética e os preços têm data. Uma mudança de tarifa altera os pontos de empate.',
    'Conferi o formato das 30 respostas, não o conteúdo. Também não medi o consumo na tomada; a energia é estimada pela potência da placa.',
    'O tempo de resposta com vários usuários é uma aproximação, não um teste com pessoas reais.',
    'Avaliei custo, formato e velocidade. Não avaliei a segurança dos modelos.',
  ],
  path: [
    { table: 'llm-research-bench', size: '6 arquivos', why: 'Velocidade, memória e qualidade de 7 modelos, medidas em outro repositório meu. Cada arquivo tem um código que acusa qualquer alteração.' },
    { table: 'analyze.py', size: '10.000 simulações', why: 'Preço das APIs, energia e horas de manutenção variam ao mesmo tempo. No volume estudado, a nuvem venceu em todas.' },
    { table: 'slm_viability.json', size: '7 situações', why: 'Cada uma tem um critério de decisão próprio. Parte deles foi refeita depois de uma revisão, e isso está registrado.' },
  ],
}

const en: Story = {
  question: 'Is it better to own a GPU or pay for an AI API?',
  answer:
    'Pay for the API, in the case I built. It costs $3.30 a month and your own GPU $83.57. At this volume, I would only use the GPU if the data could not leave the company.',
  data: 'Measurements on a GTX 1050 Ti and 2026 prices',
  tools: 'Python, dbt, Monte Carlo',
  context: [
    'Running a language model on your own machine is often sold as cheaper and safer than paying for an API. I wanted to do the whole sum, the way a manager would need it to decide.',
    'I started from my own measurements on a GTX 1050 Ti, a simple 4 GB card, and from a hypothetical case: a retail company with 15 thousand tickets a month. The measurements are real; the company is not.',
  ],
  steps: [
    {
      question: 'What does each one cost?',
      text: [
        'I built the case of a store with 15 thousand tickets a month, which makes 21.75 million tokens. A token is a piece of a word, and the API charges for them.',
        'It is easy to count only the card’s electricity. But someone has to update, watch and fix the machine. At four hours a month, that is 84% of the cost.',
      ],
      found: 'At this volume, the API costs 25 times less, and almost all of the GPU cost is people.',
      how: [
        'Each ticket uses 1,200 tokens in and 250 out. Times 15 thousand, 21.75 million a month.',
        'Cheapest API: $0.10 per million in and $0.40 out. Weighing both, $0.152 per million, or $3.30 a month.',
        'Machine: $270 over 36 months, or $7.50.',
        'Electricity: 40 watts on all month plus the extra when it works, at $0.19 per kWh. That is $6.07.',
        'Upkeep: 4 hours at $17.50, or $70. Total: $83.57.',
      ],
      notes: [
        { title: 'What was measured and what is assumed', text: 'Speed and memory were measured on the card. The company is hypothetical, prices are from December 2026 and electricity is estimated from power ratings.' },
        { title: 'If prices change', text: 'I simulated 10 thousand combinations of API price, electricity and upkeep hours. At this volume, the API won all of them.' },
        { title: 'Are four hours a lot?', text: 'It is an hour a week to update the system, check that it is up and swap the model. With none at all, the GPU would cost $13.57, still four times the API.' },
        { title: 'Why the card sits almost idle', text: 'This volume uses under 5% of its capacity. You pay for a whole machine and use a slice.' },
      ],
      code: 'monthlyCost',
    },
    {
      question: 'With more use, does the GPU pay off?',
      text: [
        'The GPU costs about the same idle or working. The API charges by use. At some volume the two meet, and from there the GPU wins.',
        'Move the controls. With four hours of upkeep, they do not meet even at the limit of the card. With no upkeep at all, they meet at 104 million tokens, almost five times what the store uses.',
      ],
      found: 'Upkeep decides, more than volume.',
      how: [
        'I added up what does not change with use: machine, idle electricity and upkeep. That is $82.97 a month.',
        'I computed what each million tokens saves: $0.152 from the API minus $0.028 of extra electricity, or $0.124.',
        'I divided: $82.97 ÷ $0.124 = 668 million tokens a month to break even.',
        'I compared it with the limit of the card, 330 million. It does not get there.',
        'With no upkeep, the fixed part drops to $12.97 and the break-even to 104 million.',
      ],
      notes: [
        { title: 'Where the limit comes from', text: 'It is what the card processes in a month working 70% of the time. Beyond that, you would need another one.' },
        { title: 'Why the lines are straight', text: 'The API price is per token and the extra electricity grows with use. The rest of the GPU cost is fixed.' },
        { title: 'With two machines', text: 'The machine and idle electricity double, electricity in use follows volume, and upkeep grows by half. At 500 million tokens, it would be $144.71 against $75.86 for the API. This is a projection, not a measurement.' },
        { title: 'The number that matters most', text: 'Each hour of upkeep a month pushes the break-even by about 141 million tokens. Getting that estimate wrong changes the decision.' },
      ],
      code: 'breakeven',
    },
    {
      question: 'What if the API is more expensive?',
      text: [
        'I compared four APIs. Each line joins two volumes: on the left, the break-even with no upkeep; on the right, with four hours a month.',
        'Only against the most expensive, GPT-5.4 mini, does the break-even with upkeep fit one card: 61 million tokens, almost three times what the store uses. For the other three, it lies beyond the limit.',
      ],
      found: 'Only against the most expensive API does your own GPU pay off with one card.',
      how: [
        'I combined the input and output price of each API in the same proportion as the tickets: 83% in and 17% out.',
        'Per million tokens, that gives $0.15, $0.17, $0.23 and $1.40.',
        'I redid the division from the previous step for each, with and without upkeep.',
        'I marked the limit of one card, to separate a possible break-even from one that only exists on paper.',
      ],
      notes: [
        { title: 'How to read it', text: 'To the right of the dashed line, one card cannot handle the volume. A break-even there exists on paper, but not in practice with a single machine.' },
        { title: 'Why the gap is so wide', text: 'GPT-5.4 mini charges nine times what Gemini Flash-Lite does. The dearer the API, the sooner the GPU pays off.' },
        { title: 'Is the comparison fair?', text: 'Not entirely. The dearest API usually answers better than a 2-billion-parameter model on a 4 GB card. Swapping one for the other may cost quality.' },
      ],
    },
    {
      question: 'When would I use the GPU anyway?',
      text: [
        'When the data cannot leave the company, by contract or by law, the API stops being an option. Then the question becomes: can the small model cope?',
        'In a test of 30 document extractions, all came out in the requested format. I did not check whether the content was right, and I would before using it. For chatting with several customers at once it does not work: the estimated wait is 40 seconds.',
      ],
      found: 'I would use the GPU only to read documents, one at a time.',
      how: [
        'I listed seven situations and wrote a decision rule for each. Here are the four most useful.',
        'For extraction, I forced the model to follow a fixed format. Without that, 18 of 30 answers were valid; with it, 30 of 30.',
        'For the chat, I multiplied the time of one answer, 8 seconds, by five people: 40 seconds.',
        'For agents in a row, I used the rate without a forced format: 0.6 × 0.6 × 0.6 = 0.216, or 22%.',
      ],
      notes: [
        { title: 'What 30 answers are worth', text: 'It is a fixed set, with one model and one kind of question. The true rate of valid format could be anywhere from 89% up.' },
        { title: 'Format is not content', text: 'An answer can have every field in place and the wrong value. Measuring that would take someone checking document by document.' },
        { title: 'Why not chain agents', text: 'Three models in memory would not fit the card. And each step depends on the previous one, so errors multiply. With native tool calling, in another test, 18 of 18 worked; the memory problem remains.' },
        { title: 'What I did not evaluate', text: 'The safety of the models. The tests are prepared but have not run, so I do not recommend a chat open to the public.' },
      ],
    },
  ],
  conclusion: 'For a company this size, the API is cheaper and less work. The GPU is justified by privacy, not by price.',
  would: [
    'I would start with the API and leave the GPU for documents that cannot leave the building.',
    'Before buying the card, I would ask who is going to look after it.',
  ],
  change: 'A company that already has someone looking after servers, with hours to spare. Upkeep would hardly count, and the break-even would drop to about 104 million tokens.',
  limits: [
    'The company is hypothetical and prices are dated. A change in rates moves the break-even points.',
    'I checked the format of the 30 answers, not the content. I also did not measure power at the socket; electricity is estimated from the card’s rating.',
    'The response time with several users is an approximation, not a test with real people.',
    'I evaluated cost, format and speed. I did not evaluate the safety of the models.',
  ],
  path: [
    { table: 'llm-research-bench', size: '6 files', why: 'Speed, memory and quality of 7 models, measured in another repository of mine. Each file has a code that flags any change.' },
    { table: 'analyze.py', size: '10,000 simulations', why: 'API prices, electricity and upkeep hours vary at the same time. At the volume studied, the cloud won all of them.' },
    { table: 'slm_viability.json', size: '7 situations', why: 'Each has its own decision rule. Some were redone after a review, and that is on record.' },
  ],
}

export const story: StoryModule['story'] = { pt, en }
export { figures }
export const dataFile = 'web/src/data/p09.json'
export const links: StoryModule['links'] = [
  { label: { pt: 'Análise', en: 'Analysis' }, path: ANALYZE },
  { label: { pt: 'Modelo SQL', en: 'SQL model' }, path: 'projects/01-retail-analytics/dbt_project/models/marts/mart_slm_tco_baseline.sql' },
  { label: { pt: 'Decisão', en: 'Decision' }, path: 'docs/decisions/0017-slm-viability-study.md' },
]
