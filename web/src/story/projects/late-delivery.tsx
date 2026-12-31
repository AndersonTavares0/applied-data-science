import { useState } from 'react'
import { p02 } from '../../data/p02'
import { Bars, HLine, Legend, Plot, Reading, RowName, Slider, Split, Squares, Text, VLine, below, tone, useFig } from '../figures/kit'
import type { Both, FigDef, Story, StoryModule } from '../types'

const TRAIN = 'projects/02-late-delivery/scripts/train_model.py'
const FEATURES = 'projects/02-late-delivery/src/late_delivery/features.py'

const moments: Both[] = [
  { pt: 'Compra', en: 'Purchase' },
  { pt: 'Pagamento aprovado', en: 'Payment approved' },
  { pt: 'Postagem', en: 'Dispatch' },
  { pt: 'Entrega', en: 'Delivery' },
  { pt: 'Avaliação', en: 'Review' },
]
const allowed: Both[] = [
  { pt: 'prazo prometido', en: 'promised time' },
  { pt: 'estado do cliente', en: 'customer state' },
  { pt: 'estado do vendedor', en: 'seller state' },
  { pt: 'preço e frete', en: 'price and freight' },
  { pt: 'peso e tamanho', en: 'weight and size' },
  { pt: 'categoria', en: 'category' },
  { pt: 'mês, dia da semana e hora', en: 'month, weekday and hour' },
  { pt: 'forma de pagamento', en: 'payment method' },
]
const forbidden: Both[] = [
  { pt: 'hora da aprovação', en: 'approval time' },
  { pt: 'data da postagem', en: 'dispatch date' },
  { pt: 'data da entrega', en: 'delivery date' },
  { pt: 'status do pedido', en: 'order status' },
  { pt: 'nota do cliente', en: 'customer score' },
]

function OrderLife() {
  const { p, lang } = useFig()
  return (
    <>
      <ol className="p2-life">
        {moments.map((moment, i) => (
          <li key={moment.en} className={i === 0 ? 'p2-now' : undefined}>{moment[lang]}</li>
        ))}
      </ol>
      <div className="p2-inputs">
        <div>
          <p className="s-sub">{p('O modelo pode ver', 'The model may see')}</p>
          <ul>{allowed.map((item) => <li key={item.en} className="p2-yes">{item[lang]}</li>)}</ul>
        </div>
        <div>
          <p className="s-sub">{p('O modelo não pode ver', 'The model may not see')}</p>
          <ul>{forbidden.map((item) => <li key={item.en} className="p2-no">{item[lang]}</li>)}</ul>
        </div>
      </div>
    </>
  )
}

const rolling = p02.rolling_origin.logistic
const finalTest = p02.models.logistic.metrics
// Months counted from January 2017: end of training, start and end of each exam.
const exams = [
  { train: 3, from: 6, to: 9, late: rolling[0].late_rate },
  { train: 6, from: 9, to: 12, late: rolling[1].late_rate },
  { train: 9, from: 12, to: 15, late: rolling[2].late_rate },
  { train: 12, from: 15, to: 20, late: finalTest.late_rate },
]

function Exams() {
  const { p, n } = useFig()
  const X = (month: number) => (month / 20) * 100
  const names = [p('1ª prova', '1st exam'), p('2ª prova', '2nd exam'), p('3ª prova', '3rd exam'), p('Prova final', 'Final exam')]
  return (
    <>
      <Legend items={[[p('Aprende', 'Learns'), 'mark'], [p('Provas para escolher o modelo', 'Exams to choose the model'), 'ctx'], [p('Prova final', 'Final exam'), 'sel']]} />
      <Plot
        h={170}
        pad={[0, 8, 28, 104]}
        rows
        label={p(
          'O modelo aprende no passado, espera três meses e é avaliado nos meses seguintes. Taxas de atraso nas provas: 3,4%, 8,7%, 12,9% e 4,4%.',
          'The model learns from the past, waits three months and is tested on the following months. Late rates in the exams: 3.4%, 8.7%, 12.9% and 4.4%.',
        )}
      >
        {[0, 3, 6, 9, 12, 15, 18].map((m) => <VLine key={m} x={X(m)} />)}
        {exams.map((exam, i) => {
          const y = (i + 0.5) * 25
          const last = i === 3
          return (
            <div key={names[i]}>
              <i className="p2-bar s-growx" style={{ left: 0, width: `calc(${X(exam.train)}% - 2px)`, top: `${y}%`, background: tone('mark'), animationDelay: `${i * 250}ms` }} />
              <i className="p2-bar p2-wait s-growx" style={{ left: `${X(exam.train)}%`, width: `calc(${X(exam.from - exam.train)}% - 2px)`, top: `${y}%`, animationDelay: `${i * 250 + 300}ms` }} />
              <i className="p2-bar s-growx" style={{ left: `${X(exam.from)}%`, width: `${X(exam.to - exam.from)}%`, top: `${y}%`, background: tone(last ? 'sel' : 'ctx'), animationDelay: `${i * 250 + 600}ms` }} />
              <Text x={X((exam.from + exam.to) / 2)} y={y} strong style={{ color: last ? 'var(--s-on-sel)' : 'var(--s-on-ctx)' }}>{n(exam.late * 100, 1)}%</Text>
              <RowName y={y} w={84} strong={last}>{names[i]}</RowName>
            </div>
          )
        })}
        <Text x={0} y={below()} at="l" v="t" soft>{p('até jan 17', 'to Jan 17')}</Text>
        <Text x={X(7)} y={below()} v="t" soft>{p('ago 17', 'Aug 17')}</Text>
        <Text x={X(12)} y={below()} v="t" soft>{p('jan 18', 'Jan 18')}</Text>
        <Text x={X(18)} y={below()} v="t" soft>{p('jul 18', 'Jul 18')}</Text>
      </Plot>
    </>
  )
}

/** Ten equal groups, highest risk first. */
const groups = [...p02.models.logistic.calibration].reverse()
const lateIn = groups.map((group) => Math.round(group.observed * group.n))
const allLate = lateIn.reduce((a, b) => a + b, 0)

function RiskGroups() {
  const { p, n } = useFig()
  const [k, setK] = useState(1)
  const found = lateIn.slice(0, k).reduce((a, b) => a + b, 0)
  const reviewed = groups.slice(0, k).reduce((sum, group) => sum + group.n, 0)
  const Y = (v: number) => 100 - (v / 13) * 100
  const average = finalTest.late_rate * 100
  return (
    <Split
      side={
        <>
          <Slider
            label={<>{p('Revisar os ', 'Review the ')}<strong>{k * 10}%</strong>{p(' de maior risco', ' at highest risk')}</>}
            min={1}
            max={10}
            step={1}
            value={k}
            text={p(`${k * 10}% dos pedidos`, `${k * 10}% of the orders`)}
            onChange={setK}
          />
          <Reading>
            {p(`São ${n(reviewed)} pedidos, e entre eles estão `, `That is ${n(reviewed)} orders, and among them are `)}
            <strong>{p(`${n(found)} dos ${n(allLate)} atrasos (${n((found / allLate) * 100)}%)`, `${n(found)} of the ${n(allLate)} late orders (${n((found / allLate) * 100)}%)`)}</strong>
            {p(`. Sorteando a mesma quantidade, seriam ${k * 10}%.`, `. Drawing the same number at random would find ${k * 10}%.`)}
          </Reading>
        </>
      }
    >
      <Plot h={280} pad={[26, 4, 28, 34]} label={p('Atrasos em cada 100 pedidos, em dez grupos do maior para o menor risco: de 12 no primeiro a menos de 1 no último.', 'Late orders per 100, in ten groups from highest to lowest risk: from 12 in the first to under 1 in the last.')}>
        {[0, 4, 8, 12].map((v) => (
          <div key={v}>
            <HLine y={Y(v)} strong={v === 0} />
            <Text x="-10px" y={Y(v)} at="r" soft>{v}</Text>
          </div>
        ))}
        {groups.map((group, i) => {
          const v = group.observed * 100
          return (
            <div key={group.predicted}>
              <i className="s-col-bar s-growy" style={{ left: `${i * 10 + 1.2}%`, width: '7.6%', height: `${(v / 13) * 100}%`, background: tone(i < k ? 'sel' : 'ctx') }} />
              {i < k || i === 9 ? (
                <Text x={i * 10 + 5} y={`calc(${Y(v)}% - 5px)`} v="b" strong size={16} style={{ zIndex: 1 }}>
                  <span className="s-halo">{v >= 0.5 ? n(v) : n(v, 1)}</span>
                </Text>
              ) : null}
            </div>
          )
        })}
        <HLine y={Y(average)} dash />
        <Text x={100} y={Y(average)} at="r" v="b" soft style={{ marginTop: -6 }}>{p(`média: ${n(average)} em cada 100`, `average: ${n(average)} per 100`)}</Text>
        <Text x={0} y={below()} at="l" v="t" strong>{p('maior risco', 'highest risk')}</Text>
        <Text x={100} y={below()} at="r" v="t" soft>{p('menor risco', 'lowest risk')}</Text>
      </Plot>
    </Split>
  )
}

const recall = { model: finalTest.top_decile.recall * 100, rule: p02.baselines.state_rate.top_decile!.recall * 100 }

function AgainstRule() {
  const { p, n } = useFig()
  return (
    <Bars
      max={32}
      label={p('Atrasos encontrados revisando 10% dos pedidos: modelo 28%, regra por estado 12%, sorteio 10%.', 'Late orders found by reviewing 10%: model 28%, state rule 12%, random 10%.')}
      rows={[
        { name: p('Modelo', 'Model'), value: recall.model, text: `${n(recall.model)}%`, c: 'sel' },
        { name: p('Regra: estados que mais atrasam', 'Rule: states with most delays'), value: recall.rule, text: `${n(recall.rule)}%`, c: 'ctx' },
        { name: p('Sorteio', 'Random'), value: 10, text: '10%', c: 'ctx' },
      ]}
    />
  )
}

function OutOf100() {
  const { p } = useFig()
  const hits = Math.round(finalTest.top_decile.precision * 100)
  return (
    <div className="p2-hundred" role="img" aria-label={p(`De cada 100 pedidos apontados pelo modelo, ${hits} atrasam e ${100 - hits} chegam no prazo.`, `Of every 100 orders the model flags, ${hits} are late and ${100 - hits} arrive on time.`)}>
      <Squares total={100} on={hits} c="sel" />
      <div>
        <p><strong>{hits}</strong>{p('atrasam mesmo. Aqui um aviso ou uma cobrança poderia ajudar.', 'really are late. Here a warning or a nudge could help.')}</p>
        <p><strong>{100 - hits}</strong>{p('chegariam no prazo. A revisão desses seria trabalho perdido.', 'would arrive on time. Reviewing them would be wasted work.')}</p>
      </div>
    </div>
  )
}

const figures: FigDef[] = [
  {
    title: { pt: 'A vida de um pedido', en: 'The life of an order' },
    sub: { pt: 'O modelo para na primeira etapa', en: 'The model stops at the first stage' },
    Body: OrderLife,
    code: FEATURES,
  },
  {
    title: { pt: 'Aprender no passado, ser avaliado no futuro', en: 'Learn from the past, be tested on the future' },
    sub: { pt: 'O tracejado é a espera de três meses; os números, a taxa de atraso de cada prova', en: 'Dashed is the three-month wait; the numbers are the late rate of each exam' },
    Body: Exams,
    code: TRAIN,
    table: ({ p, n }) => ({
      head: [p('Prova', 'Exam'), p('Pedidos no treino', 'Training orders'), p('Pedidos avaliados', 'Tested orders'), p('Atrasam', 'Late'), 'AUC', p('Atrasos nos 10% de maior risco', 'Late orders in the top 10%')],
      rows: [
        ...rolling.map((row, i) => [p(`${i + 1}ª`, String(i + 1)), n(row.train_n), n(row.test_n), `${n(row.late_rate * 100, 1)}%`, n(row.roc_auc, 3), `${n(row.top_decile_recall * 100)}%`]),
        [p('Final', 'Final'), n(p02.train.n), n(finalTest.n), `${n(finalTest.late_rate * 100, 1)}%`, n(finalTest.roc_auc, 3), `${n(recall.model)}%`],
      ],
    }),
  },
  {
    title: { pt: 'Atrasos em cada 100 pedidos, por grupo de risco', en: 'Late orders per 100, by risk group' },
    sub: { pt: 'Mova o controle para escolher quantos pedidos revisar', en: 'Move the control to choose how many orders to review' },
    Body: RiskGroups,
    wide: true,
    split: true,
    code: TRAIN,
    table: ({ p, n }) => ({
      head: [p('Grupo', 'Group'), p('Pedidos', 'Orders'), p('Risco previsto', 'Predicted risk'), p('Atrasaram', 'Were late'), p('Taxa real', 'Real rate')],
      rows: groups.map((group, i) => [i === 0 ? p('1 (maior risco)', '1 (highest risk)') : i === 9 ? p('10 (menor risco)', '10 (lowest risk)') : String(i + 1), n(group.n), `${n(group.predicted * 100, 1)}%`, n(lateIn[i]), `${n(group.observed * 100, 1)}%`]),
    }),
  },
  {
    title: { pt: 'Atrasos encontrados revisando 10% dos pedidos', en: 'Late orders found by reviewing 10% of orders' },
    sub: { pt: 'Mesma quantidade de trabalho nos três casos', en: 'Same amount of work in all three' },
    Body: AgainstRule,
    code: FEATURES,
    table: ({ p, n }) => ({
      head: [p('Quem escolhe', 'Who chooses'), p('Pedidos revisados', 'Orders reviewed'), p('Atrasos encontrados', 'Late orders found')],
      rows: [
        [p('Modelo', 'Model'), n(finalTest.top_decile.n_selected), `${n(recall.model, 1)}%`],
        [p('Regra por estado', 'State rule'), n(p02.baselines.state_rate.top_decile!.n_selected), `${n(recall.rule, 1)}%`],
        [p('Sorteio', 'Random'), n(finalTest.top_decile.n_selected), `${n(10, 1)}%`],
      ],
    }),
  },
  {
    title: { pt: 'De cada 100 pedidos que o modelo aponta', en: 'Of every 100 orders the model flags' },
    sub: { pt: 'Grupo dos 10% de maior risco', en: 'Group of the 10% at highest risk' },
    Body: OutOf100,
    code: TRAIN,
    table: ({ p, n }) => ({
      head: [p('Quanto revisar', 'How much to review'), p('Pedidos', 'Orders'), p('Atrasam em cada 100', 'Late per 100'), p('Atrasos encontrados', 'Late orders found')],
      rows: p02.models.logistic.capacity.map((row) => [`${n(row.capacity * 100)}%`, n(row.n_selected), n(row.precision * 100, 1), `${n(row.recall * 100, 1)}%`]),
    }),
  },
]

const pt: Story = {
  question: 'Dá para saber, na hora da compra, qual pedido vai atrasar?',
  answer:
    'Em parte. Olhando só os 10% de pedidos com maior risco, o modelo encontra 28% dos atrasos. Mas 88 em cada 100 avisos são de pedidos que chegariam no prazo, então eu faria um piloto antes de usar.',
  data: '43.691 pedidos no treino, 32.150 no teste',
  tools: 'Python, scikit-learn, dbt',
  context: [
    'O [projeto anterior](retail-analytics) mediu os atrasos que já aconteceram. Este tenta se antecipar: no instante em que o cliente fecha a compra, dá para saber quais pedidos têm mais chance de atrasar?',
    'Se desse, uma pessoa poderia agir antes, avisando o cliente ou cobrando o vendedor. O cuidado maior foi na avaliação: é fácil fazer um modelo parecer bom olhando para o passado, e difícil fazer isso valer para o mês que vem.',
  ],
  steps: [
    {
      question: 'O que se sabe na hora da compra?',
      text: [
        'O objetivo é agir antes: uma pessoa revisa o pedido arriscado e tenta evitar o atraso, por exemplo cobrando o vendedor. Então o modelo só pode usar o que existe quando o cliente fecha a compra.',
        'Parece óbvio, mas a tabela tem colunas que entregam a resposta, como a data da entrega. Com elas, o modelo pareceria ótimo no teste e não serviria para nada na prática.',
      ],
      found: 'O modelo recebe só o que já se sabe na compra. O resto fica bloqueado por um teste.',
      how: [
        'Montei uma tabela com um pedido por linha e tudo o que se sabe sobre ele.',
        'Escrevi a lista do que pode entrar: 27 informações, todas conhecidas na compra.',
        'Escrevi também a lista do que é proibido: nove colunas que só existem depois ou servem para calcular o atraso, como status, data da postagem e nota.',
        'Um teste confere, a cada mudança no código, que as duas listas não se misturam.',
        'Deixei de fora 2.965 pedidos sem data de entrega, porque não dá para saber se atrasaram.',
      ],
      notes: [
        { title: 'Por que uma lista do que pode', text: 'Se eu listasse só o proibido, uma coluna nova na tabela entraria no modelo sem ninguém perceber. Com a lista do permitido, ela fica fora até ser incluída de propósito.' },
        { title: 'O que ele acaba usando', text: 'As duas informações que mais pesam são o prazo prometido e o estado do cliente. As outras ajudam pouco.' },
        { title: 'Mês e dia da semana viram um círculo', text: 'Dezembro e janeiro são vizinhos, mas 12 e 1 parecem distantes. Transformei o mês e o dia da semana em posições em um círculo, para o modelo entender isso.' },
        { title: 'Os pedidos sem data', text: 'Ficaram assim por cancelamento, falta do produto, entrega em aberto ou data ausente. O modelo só fala de pedidos que chegam.' },
      ],
      code: 'allowList',
    },
    {
      question: 'Como avaliar sem se enganar?',
      text: [
        'A taxa de atraso muda muito de um mês para outro. Se eu misturasse os pedidos ao acaso, o modelo aprenderia com vizinhos dos pedidos que deveria prever.',
        'Por isso ele aprende no passado e é avaliado no futuro, quatro vezes. Entre uma coisa e outra há três meses de espera, para dar tempo de os pedidos chegarem.',
      ],
      found: 'Assim a prova se parece com o uso real: decidir hoje com o que se aprendeu antes.',
      how: [
        'Escolhi três datas de corte: julho e outubro de 2017 e janeiro de 2018.',
        'Em cada uma, treinei com pedidos comprados até três meses antes e avaliei nos três meses seguintes.',
        'Comparei dois modelos nessas três provas, sem tocar na prova final.',
        'A regressão logística teve precisão média de 0,122, contra 0,107 do boosting. Fiquei com ela.',
        'Treinei com 43.691 pedidos, até dezembro de 2017, e avaliei uma vez em 32.150, de abril a agosto de 2018.',
      ],
      notes: [
        { title: 'Por que esperar três meses', text: 'Se eu treinasse só com pedidos já entregues até ontem, entrariam os rápidos e ficariam de fora justamente os atrasados.' },
        { title: 'O que são os dois modelos', text: 'A regressão logística soma o peso de cada informação. O boosting combina muitas árvores de decisão pequenas. Aqui, o mais simples foi melhor.' },
        { title: 'Por que não ajustei nada', text: 'Usei os dois com a configuração padrão. Com um único período de teste, ficar ajustando até melhorar faria a nota final mentir.' },
        { title: 'Um porém', text: 'Três versões anteriores do modelo já tinham sido medidas nos mesmos pedidos da prova final. O resultado pode ser otimista.' },
      ],
      code: 'temporalSplit',
    },
    {
      question: 'O modelo separa quem vai atrasar?',
      text: [
        'Ordenei os 32.150 pedidos da prova final do maior para o menor risco e dividi em dez grupos iguais. Um modelo inútil teria colunas da mesma altura.',
        'Aqui elas descem quase em escada. O modelo sabe ordenar os pedidos, embora esteja longe de adivinhar cada um.',
      ],
      found: 'No grupo de maior risco, 12 em cada 100 atrasam. No de menor, menos de 1.',
      how: [
        'O modelo dá a cada pedido um risco entre 0 e 1. Ordenei todos por esse número.',
        'Cortei em dez grupos de 3.215 pedidos.',
        'Contei os atrasos de verdade em cada grupo. No primeiro, 395 em 3.215, ou 12,3%. No último, 12 em 3.215, ou 0,4%.',
        'O total é 1.421 atrasos. O primeiro grupo sozinho tem 395 ÷ 1.421 = 28% deles.',
      ],
      notes: [
        { title: 'A medida técnica', text: 'A AUC é de 0,723: a chance de o modelo dar risco maior a um pedido que atrasou do que a um que não atrasou. Sorteio dá 0,5. Nas três provas anteriores, a média foi 0,613.' },
        { title: 'O resultado oscila', text: 'Separando os 10% de maior risco dentro de cada mês, o modelo encontra 45% dos atrasos em abril e só 12% em agosto.' },
        { title: 'Não use como probabilidade', text: 'Ele prevê 3,4% de atraso em média e o real foi 4,4%. Serve para ordenar pedidos, não para dizer “este tem 8% de chance”.' },
        { title: 'Por que a escada tem um degrau fora', text: 'O sétimo grupo atrasa um pouco mais que o sexto. Com cerca de 90 atrasos em cada um, uma diferença dessas é esperada.' },
      ],
      code: 'capacity',
    },
    {
      question: 'É melhor que uma regra simples?',
      text: [
        'Uma pessoa resolveria isso em uma tarde: revisar primeiro os pedidos para os estados que mais atrasam. Se o modelo não ganhasse disso, não valeria o trabalho.',
        'Ganha. Revisando a mesma quantidade de pedidos, a regra encontra 12% dos atrasos e o modelo, 28%.',
      ],
      found: 'Com o mesmo trabalho, o modelo encontra mais que o dobro de atrasos que a regra.',
      how: [
        'Calculei a taxa de atraso de cada estado usando só os pedidos do treino.',
        'Somei 100 pedidos “médios” a cada estado, para um lugar com três entregas não aparecer com 0% ou 100%.',
        'Dei a cada pedido do teste a taxa do seu estado e peguei os 10% com a maior.',
        'A regra acerta 173 atrasos em 3.215 pedidos. O modelo, 395.',
      ],
      notes: [
        { title: 'Por que a regra fica perto do sorteio', text: 'Ela enche a lista com pedidos do Rio, que atrasava muito nos meses de treino. No período avaliado, o Rio já tinha caído para perto da média.' },
        { title: 'Quão firme é esse número', text: 'Refazendo a conta 500 vezes com sorteios dos pedidos, os 28% variam de 26% a 30%. A distância para a regra não é acaso da amostra.' },
        { title: 'Por que comparar com algo simples', text: 'Todo modelo ganha do nada. A pergunta útil é se ele ganha do que alguém faria sem ele.' },
      ],
      code: 'stateRule',
    },
    {
      question: 'Vale a pena colocar em uso?',
      text: [
        'Mesmo entre os pedidos de maior risco, a maioria chega no prazo. Alguém revisaria todos eles à toa.',
        'Isso pode compensar, se revisar for barato e existir algo a fazer com o aviso. Os dados não dizem nem uma coisa nem outra.',
      ],
      found: 'Sem saber quanto custa revisar um pedido, não dá para dizer se vale a pena.',
      how: [
        'No grupo de maior risco, 395 de 3.215 atrasam. São 12 em cada 100, e 88 avisos sem necessidade.',
        'Revisando metade disso, 5% dos pedidos, a proporção melhora pouco: 15 em cada 100.',
        'Revisando o dobro, 20%, encontro 47% dos atrasos, mas só 10 em cada 100 avisos acertam.',
        'A conta que falta: atrasos evitados vezes o custo de um atraso, menos pedidos revisados vezes o custo de revisar.',
      ],
      notes: [
        { title: 'O que faria a conta fechar', text: 'Saber quanto custa revisar um pedido, quanto custa um atraso e quantos atrasos o aviso realmente evita. O modelo só responde onde olhar.' },
        { title: 'Encontrar não é evitar', text: 'Achar 395 pedidos que vão atrasar não significa evitar 395 atrasos. Alguns vão atrasar mesmo com alguém cobrando.' },
        { title: 'Por que publico assim mesmo', text: 'Dizer “ainda não” com os números à vista ajuda mais do que mostrar um modelo com nota boa e esconder a dúvida.' },
      ],
    },
  ],
  conclusion: 'O modelo aponta melhor que uma regra simples, mas erra 88 em cada 100 avisos. Não há informação para dizer que ele se paga.',
  would: [
    'Não colocaria em uso ainda. Faria um piloto pequeno: uma pessoa recebe a lista do dia, age em parte dos pedidos e compara com o restante.',
    'Se os atrasos evitados valessem mais do que o trabalho de revisar, aí sim valeria automatizar.',
  ],
  change: 'Um piloto mostrando que o aviso evita atrasos, e a um custo menor que o do atraso. Ou o nome da transportadora, que provavelmente melhoraria muito a previsão.',
  limits: [
    'Três versões anteriores do modelo já tinham sido medidas nessa mesma amostra. O resultado pode ser otimista: nas três provas anteriores, ele encontrou entre 16% e 23% dos atrasos, e não 28%.',
    'O desempenho oscila. Separando os 10% de maior risco dentro de cada mês, ele encontra 45% dos atrasos em abril e 12% em agosto.',
    'O modelo subestima o risco: prevê 3,4% de atraso em média, e o real foi 4,4%. Serve para ordenar, não para informar uma probabilidade.',
  ],
  path: [
    { table: 'mart_order_features', size: '99.441 linhas', why: 'Traz o que se sabe na compra e também colunas posteriores, como status e entrega, que a lista do permitido deixa fora do modelo.' },
    { table: 'train_model.py', size: '3 provas', why: 'O modelo treina no passado e é medido depois de três meses de espera, três vezes, antes da prova final.' },
    { table: 'amostra de teste', size: '32.150 pedidos', why: 'Compras de abril a agosto de 2018. O treino para em dezembro de 2017, para dar tempo de as entregas terminarem.' },
  ],
}

const en: Story = {
  question: 'Can we tell, at checkout, which order will be late?',
  answer:
    'Partly. Looking only at the 10% of orders with the highest risk, the model finds 28% of the late ones. But 88 in every 100 warnings are for orders that would arrive on time, so I would run a pilot before using it.',
  data: '43,691 orders to train, 32,150 to test',
  tools: 'Python, scikit-learn, dbt',
  context: [
    'The [previous project](retail-analytics) measured delays that had already happened. This one tries to get ahead: at the moment the customer checks out, can we tell which orders are more likely to be late?',
    'If so, someone could act early, by warning the customer or nudging the seller. The main care went into the evaluation: it is easy to make a model look good on the past, and hard to make that hold for next month.',
  ],
  steps: [
    {
      question: 'What is known at checkout?',
      text: [
        'The goal is to act early: a person reviews the risky order and tries to prevent the delay, for example by nudging the seller. So the model may only use what exists when the customer checks out.',
        'It sounds obvious, but the table has columns that give the answer away, such as the delivery date. With them, the model would look great in testing and be useless in practice.',
      ],
      found: 'The model receives only what is known at checkout. A test blocks everything else.',
      how: [
        'I built a table with one order per row and everything known about it.',
        'I wrote the list of what may enter: 27 pieces of information, all known at checkout.',
        'I also wrote the list of what is forbidden: nine columns that only exist later or are used to compute the delay, such as status, dispatch date and score.',
        'A test checks, on every code change, that the two lists never mix.',
        'I left out 2,965 orders with no delivery date, since there is no way to know if they were late.',
      ],
      notes: [
        { title: 'Why a list of what is allowed', text: 'If I only listed what is forbidden, a new column in the table would enter the model unnoticed. With an allowed list, it stays out until someone adds it on purpose.' },
        { title: 'What it ends up using', text: 'The two that weigh most are the promised time and the customer’s state. The others help little.' },
        { title: 'Month and weekday become a circle', text: 'December and January are neighbours, but 12 and 1 look far apart. I turned month and weekday into positions on a circle, so the model can tell.' },
        { title: 'Orders with no date', text: 'They were cancelled, out of stock, still open or missing the date. The model only speaks about orders that arrive.' },
      ],
      code: 'allowList',
    },
    {
      question: 'How to evaluate without fooling myself?',
      text: [
        'The late rate changes a lot from month to month. If I shuffled the orders, the model would learn from neighbours of the very orders it should predict.',
        'So it learns from the past and is tested on the future, four times. In between there are three months of waiting, to give orders time to arrive.',
      ],
      found: 'This makes the exam look like real use: deciding today with what was learned before.',
      how: [
        'I picked three cut-off dates: July and October 2017 and January 2018.',
        'For each, I trained on orders bought up to three months earlier and tested on the next three months.',
        'I compared two models in those three exams, without touching the final one.',
        'Logistic regression had an average precision of 0.122, against 0.107 for boosting. I kept it.',
        'I trained on 43,691 orders, up to December 2017, and tested once on 32,150, from April to August 2018.',
      ],
      notes: [
        { title: 'Why wait three months', text: 'If I trained only on orders delivered by yesterday, the fast ones would get in and the late ones would be exactly those left out.' },
        { title: 'What the two models are', text: 'Logistic regression adds up the weight of each piece of information. Boosting combines many small decision trees. Here, the simpler one did better.' },
        { title: 'Why I tuned nothing', text: 'I used both with default settings. With a single test period, tuning until it improves would make the final score lie.' },
        { title: 'One caveat', text: 'Three earlier versions of the model had already been measured on the same orders as the final exam. The result may be optimistic.' },
      ],
      code: 'temporalSplit',
    },
    {
      question: 'Does the model separate the late ones?',
      text: [
        'I sorted the 32,150 orders of the final exam from highest to lowest risk and split them into ten equal groups. A useless model would have columns of equal height.',
        'Here they go down almost like stairs. The model can rank orders, though it is far from guessing each one.',
      ],
      found: 'In the highest-risk group, 12 in 100 are late. In the lowest, under 1.',
      how: [
        'The model gives each order a risk between 0 and 1. I sorted all of them by that number.',
        'I cut them into ten groups of 3,215 orders.',
        'I counted the orders that really were late in each. In the first, 395 of 3,215, or 12.3%. In the last, 12 of 3,215, or 0.4%.',
        'The total is 1,421 late orders. The first group alone holds 395 ÷ 1,421 = 28% of them.',
      ],
      notes: [
        { title: 'The technical measure', text: 'The AUC is 0.723: the chance that the model gives a late order a higher risk than an on-time one. Random gives 0.5. In the three earlier exams, the average was 0.613.' },
        { title: 'The result swings', text: 'Taking the 10% at highest risk within each month, the model finds 45% of the late orders in April and only 12% in August.' },
        { title: 'Do not use it as a probability', text: 'It predicts 3.4% late on average and the real figure was 4.4%. It is good for ranking orders, not for saying “this one has an 8% chance”.' },
        { title: 'Why one stair is out of place', text: 'The seventh group is late slightly more often than the sixth. With about 90 late orders in each, a difference like that is expected.' },
      ],
      code: 'capacity',
    },
    {
      question: 'Is it better than a simple rule?',
      text: [
        'A person could solve this in an afternoon: review first the orders going to the states with most delays. If the model did not beat that, it would not be worth the work.',
        'It does. Reviewing the same number of orders, the rule finds 12% of the late ones and the model 28%.',
      ],
      found: 'With the same work, the model finds more than twice as many late orders as the rule.',
      how: [
        'I computed the late rate of each state using only the training orders.',
        'I added 100 “average” orders to each state, so a place with three deliveries would not show 0% or 100%.',
        'I gave each test order the rate of its state and took the 10% with the highest.',
        'The rule hits 173 late orders in 3,215. The model, 395.',
      ],
      notes: [
        { title: 'Why the rule is close to random', text: 'It fills the list with orders to Rio, which was very late in the training months. In the test period, Rio had already dropped close to the average.' },
        { title: 'How firm this number is', text: 'Redoing the count 500 times with resampled orders, the 28% ranges from 26% to 30%. The distance to the rule is not an accident of the sample.' },
        { title: 'Why compare with something simple', text: 'Any model beats nothing. The useful question is whether it beats what someone would do without it.' },
      ],
      code: 'stateRule',
    },
    {
      question: 'Is it worth putting to use?',
      text: [
        'Even among the highest-risk orders, most arrive on time. Someone would review all of those for nothing.',
        'That may still pay off, if reviewing is cheap and there is something to do with the warning. The data say neither.',
      ],
      found: 'Without knowing what it costs to review an order, there is no way to say if it is worth it.',
      how: [
        'In the highest-risk group, 395 of 3,215 are late. That is 12 in 100, and 88 needless warnings.',
        'Reviewing half as many, 5% of orders, helps only a little: 15 in 100.',
        'Reviewing twice as many, 20%, I find 47% of the late orders, but only 10 in 100 warnings are right.',
        'The missing sum: delays avoided times the cost of a delay, minus orders reviewed times the cost of a review.',
      ],
      notes: [
        { title: 'What would settle it', text: 'Knowing the cost of reviewing an order, the cost of a delay and how many delays the warning really avoids. The model only says where to look.' },
        { title: 'Finding is not avoiding', text: 'Spotting 395 orders that will be late does not mean avoiding 395 delays. Some will be late even with someone chasing them.' },
        { title: 'Why I publish it anyway', text: 'Saying “not yet” with the numbers in view helps more than showing a model with a good score and hiding the doubt.' },
      ],
    },
  ],
  conclusion: 'The model points better than a simple rule, but 88 in every 100 warnings are wrong. Nothing here says it would pay for itself.',
  would: [
    'I would not put it to use yet. I would run a small pilot: one person gets the list of the day, acts on part of the orders and compares with the rest.',
    'If the delays avoided were worth more than the work of reviewing, then automating would make sense.',
  ],
  change: 'A pilot showing that the warning avoids delays, at a lower cost than the delay itself. Or the name of the carrier, which would probably improve the prediction a lot.',
  limits: [
    'Three earlier versions of the model had already been measured on this same sample. The result may be optimistic: in the three earlier exams it found between 16% and 23% of the late orders, not 28%.',
    'Performance swings. Taking the 10% at highest risk within each month, it finds 45% of the late orders in April and 12% in August.',
    'The model underestimates risk: it predicts 3.4% late on average, and the real figure was 4.4%. It is good for ranking, not for stating a probability.',
  ],
  path: [
    { table: 'mart_order_features', size: '99,441 rows', why: 'Holds what is known at checkout plus later columns, such as status and delivery, which the allowed list keeps out of the model.' },
    { table: 'train_model.py', size: '3 exams', why: 'The model trains on the past and is measured after a three-month wait, three times, before the final exam.' },
    { table: 'test sample', size: '32,150 orders', why: 'Purchases from April to August 2018. Training stops in December 2017, to give deliveries time to finish.' },
  ],
}

export const story: StoryModule['story'] = { pt, en }
export { figures }
export const dataFile = 'web/src/data/p02.json'
export const links: StoryModule['links'] = [
  { label: { pt: 'Treino', en: 'Training' }, path: TRAIN },
  { label: { pt: 'Modelo SQL', en: 'SQL model' }, path: 'projects/01-retail-analytics/dbt_project/models/marts/mart_order_features.sql' },
  { label: { pt: 'Decisão', en: 'Decision' }, path: 'docs/decisions/0007-temporal-holdout-and-feature-allow-list.md' },
]
