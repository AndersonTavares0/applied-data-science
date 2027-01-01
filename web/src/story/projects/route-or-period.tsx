import { p01 } from '../../data/p01'
import { p04 } from '../../data/p04'
import { Bars, Dot, Dumbbell, HLine, Legend, Line, Lines, Plot, RowName, Text, Tip, VLine, below, tone, useFig } from '../figures/kit'
import { stateName } from '../figures/states'
import type { FigDef, Story, StoryModule } from '../types'
import type { Lang } from '../../content/types'

const ANALYSIS = 'projects/04-route-or-period/scripts/analyse.py'
const LANES = 'projects/01-retail-analytics/dbt_project/models/marts/mart_late_delivery_by_lane.sql'

const topLanes = p01.lanes
  .filter((lane) => lane.seller_state === 'SP')
  .sort((a, b) => b.delivered_orders - a.delivered_orders)
  .slice(0, 7)
  .sort((a, b) => b.late_pct - a.late_pct)

const quarters = [...new Set(p04.quarterly.map((row) => row.purchase_quarter))].filter((q) => q >= p04.reference_start).sort()
const cell = (quarter: string, state: string) => p04.quarterly.find((row) => row.purchase_quarter === quarter && row.customer_state === state)!
const rate = (quarter: string, state: string) => (cell(quarter, state).late_orders / cell(quarter, state).delivered_orders) * 100
const inEpisode = (quarter: string) => quarter >= p04.episode[0] && quarter <= p04.episode[1]
const quarterOf = (quarter: string) => Math.floor((Number(quarter.slice(5, 7)) - 1) / 3) + 1
const tick = (quarter: string, lang: Lang) => `${lang === 'pt' ? `${quarterOf(quarter)}T` : `Q${quarterOf(quarter)}`} ${quarter.slice(2, 4)}`
const rioAverage = topLanes.find((lane) => lane.customer_state === 'RJ')!.late_pct

function Destinations() {
  const { n, p, lang } = useFig()
  return (
    <Bars
      max={15}
      label={p('Atraso nos sete principais destinos; o Rio tem a maior taxa, 14%.', 'Late rate in the seven main destinations; Rio has the highest, 14%.')}
      rows={topLanes.map((lane) => ({
        name: stateName(lane.customer_state, lang),
        value: lane.late_pct,
        text: `${n(lane.late_pct)}%`,
        c: lane.customer_state === 'RJ' ? 'sel' : lane.customer_state === 'SP' ? 'mark' : 'ctx',
      }))}
    />
  )
}

function Quarters() {
  const { n, p, lang } = useFig()
  const w = 100 / quarters.length
  const X = (i: number) => (i + 0.5) * w
  const Y = (v: number) => 100 - (v / 35) * 100
  const from = quarters.findIndex(inEpisode)
  const rio = quarters.map((q, i): [number, number] => [X(i), Y(rate(q, 'RJ'))])
  const sp = quarters.map((q, i): [number, number] => [X(i), Y(rate(q, 'SP'))])
  return (
    <>
      <Legend items={[[p('Para o Rio', 'To Rio'), 'sel'], [p('Para o próprio estado', 'Within São Paulo'), 'ctx']]} />
      <Plot
        h={290}
        pad={[14, 6, 40, 42]}
        interactive
        label={p(
          'Entregas atrasadas por trimestre. Para o Rio, 25% e 32% em dois trimestres e até 5% nos outros. Para São Paulo, entre 2% e 8%.',
          'Late deliveries by quarter. To Rio, 25% and 32% in two quarters and up to 5% in the others. Within São Paulo, between 2% and 8%.',
        )}
      >
        <i className="absolute" style={{ left: `${from * w}%`, width: `${2 * w}%`, top: -10, bottom: 0, background: `color-mix(in srgb, ${tone('sel')} 11%, transparent)` }} />
        {[0, 10, 20, 30].map((v) => (
          <div key={v}>
            <HLine y={Y(v)} strong={v === 0} />
            <Text x="-10px" y={Y(v)} at="r" soft>{v}%</Text>
          </div>
        ))}
        <HLine y={Y(rioAverage)} dash />
        <Text x={0} y={Y(rioAverage)} at="l" v="b" soft style={{ marginTop: -4 }}>
          {p('média do Rio', 'Rio average')}: {n(rioAverage)}%
        </Text>
        <Lines>
          <Line pts={sp} c="ctx" />
          <Line pts={rio} c="sel" w={3} />
        </Lines>
        {sp.map(([x, y]) => <Dot key={x} x={x} y={y} c="ctx" d={8} />)}
        {rio.map(([x, y]) => <Dot key={x} x={x} y={y} c="sel" />)}
        {quarters.map((q, i) =>
          inEpisode(q) ? (
            <Text key={q} x={X(i)} y={rio[i][1]} at={i === from ? 'r' : 'l'} v={i === from ? 'b' : 'm'} strong size={18} style={{ margin: i === from ? '0 0 0 -10px' : '0 0 0 12px' }}>
              {n(rate(q, 'RJ'))}%
            </Text>
          ) : null,
        )}
        {quarters.map((q, i) => (
          <Text key={q} x={X(i)} y={below(9)} v="t" strong={inEpisode(q)} soft={!inEpisode(q)} style={{ whiteSpace: 'normal', width: 26, textAlign: 'center' }}>
            {tick(q, lang)}
          </Text>
        ))}
        {quarters.map((q, i) => (
          <Tip
            key={q}
            x={i * w}
            w={w}
            side={i < 2 ? 'l' : i > 4 ? 'r' : 'c'}
            lines={[
              tick(q, lang),
              p(`Rio: ${n(rate(q, 'RJ'), 1)}% de ${n(cell(q, 'RJ').delivered_orders)} entregas`, `Rio: ${n(rate(q, 'RJ'), 1)}% of ${n(cell(q, 'RJ').delivered_orders)} deliveries`),
              p(`São Paulo: ${n(rate(q, 'SP'), 1)}% de ${n(cell(q, 'SP').delivered_orders)}`, `São Paulo: ${n(rate(q, 'SP'), 1)}% of ${n(cell(q, 'SP').delivered_orders)}`),
            ]}
          />
        ))}
      </Plot>
    </>
  )
}

function SameSeller() {
  const { p, n, s } = useFig()
  const X = (v: number) => ((v + 5) / 32) * 100
  const rows = [
    { name: p('Dois trimestres ruins', 'Two bad quarters'), gap: p04.in_episode, c: 'sel' as const },
    { name: p('Resto do tempo', 'Rest of the time'), gap: p04.outside_episode, c: 'mark' as const },
    { name: p('Tudo junto', 'All together'), gap: p04.overall, c: 'ctx' as const },
  ]
  return (
    <Plot
      h={230}
      pad={[4, 52, 30, 168]}
      rows
      interactive
      label={p(
        'Diferença entre Rio e São Paulo no mesmo vendedor: 21,4 pontos nos dois trimestres ruins, 0,7 no resto do tempo e 9,4 tudo junto.',
        'Rio minus São Paulo for the same seller: 21.4 points in the two bad quarters, 0.7 the rest of the time and 9.4 all together.',
      )}
    >
      {[0, 10, 20].map((v) => <VLine key={v} x={X(v)} strong={v === 0} />)}
      {rows.map(({ name, gap, c }, i) => {
        const y = ((i + 0.5) / rows.length) * 100
        return (
          <div key={name}>
            <i className="absolute s-growx" style={{ left: `${X(gap.ci_low_pp)}%`, width: `${X(gap.ci_high_pp) - X(gap.ci_low_pp)}%`, top: `${y}%`, height: 10, marginTop: -5, borderRadius: 5, opacity: 0.3, background: tone(c) }} />
            <Dot x={X(gap.gap_pp)} y={y} c={c} d={14} />
            <Text x={X(gap.ci_high_pp)} y={y} at="l" strong size={18} style={{ paddingLeft: 10 }}>{s(gap.gap_pp)}</Text>
            <RowName y={y} w={150} note={p(`${n(gap.sellers)} vendedores`, `${n(gap.sellers)} sellers`)}>{name}</RowName>
          </div>
        )
      })}
      {rows.map(({ name, gap }, i) => (
        <div
          key={`tip-${name}`}
          className="s-hit-row"
          style={{ top: `${(i / rows.length) * 100}%`, height: `${100 / rows.length}%` }}
        >
          <Tip
            x={0}
            w={100}
            side="c"
            lines={[
              `${name} · ${p(`${n(gap.sellers)} vendedores`, `${n(gap.sellers)} sellers`)}`,
              p(`Diferença: ${s(gap.gap_pp, 2)} p.p. (IC 95%: ${s(gap.ci_low_pp, 2)} a ${s(gap.ci_high_pp, 2)})`, `Gap: ${s(gap.gap_pp, 2)} pp (95% CI: ${s(gap.ci_low_pp, 2)} to ${s(gap.ci_high_pp, 2)})`),
              p(`Pesando por pedidos: ${s(gap.weighted_gap_pp, 2)} p.p.`, `Weighted by orders: ${s(gap.weighted_gap_pp, 2)} pp`),
            ]}
          />
        </div>
      ))}
      <Text x={X(0)} y={below()} at="l" v="t" strong style={{ marginLeft: -20 }}>{p('sem diferença', 'no difference')}</Text>
      <Text x={X(10)} y={below()} v="t" soft extra>10</Text>
      <Text x={X(20)} y={below()} v="t" soft>20</Text>
    </Plot>
  )
}

function OtherStates() {
  const { p, lang } = useFig()
  const rows = [...p04.destinations].sort((a, b) => b.episode_late_pct - a.episode_late_pct)
  return (
    <Dumbbell
      max={32}
      ticks={[0, 10, 20, 30]}
      unit="%"
      rowHeight={23}
      legend={[[p('No resto do tempo', 'The rest of the time'), 'ctx'], [p('Nos dois trimestres ruins (Rio em vermelho)', 'In the two bad quarters (Rio in red)'), 'mark']]}
      label={p('Atraso por destino, fora e dentro dos dois trimestres. O Rio vai de 4% para 28%.', 'Late rate by destination, outside and inside the two quarters. Rio goes from 4% to 28%.')}
      rows={rows.map((row) => ({ name: stateName(row.customer_state, lang), from: row.reference_late_pct, to: row.episode_late_pct, hot: row.customer_state === 'RJ' }))}
    />
  )
}

const figures: FigDef[] = [
  {
    title: { pt: 'Entregas que chegaram atrasadas', en: 'Deliveries that arrived late' },
    sub: { pt: 'Vendedores de São Paulo, por estado de destino, 2016 a 2018', en: 'São Paulo sellers, by destination state, 2016 to 2018' },
    Body: Destinations,
    code: LANES,
    table: ({ p, n, lang }) => ({
      head: [p('Destino', 'Destination'), p('Entregas', 'Deliveries'), p('Atrasadas', 'Late'), p('Taxa', 'Rate')],
      rows: topLanes.map((lane) => [stateName(lane.customer_state, lang), n(lane.delivered_orders), n(lane.late_orders), `${n(lane.late_pct, 2)}%`]),
    }),
  },
  {
    title: { pt: 'Entregas atrasadas em cada trimestre', en: 'Late deliveries in each quarter' },
    sub: { pt: 'Vendedores de São Paulo. Toque, passe o mouse ou use Tab para ver quantas entregas há em cada ponto', en: 'São Paulo sellers. Tap, hover or press Tab to see how many deliveries are behind each point' },
    Body: Quarters,
    wide: true,
    code: ANALYSIS,
    table: ({ p, n, lang }) => ({
      head: [p('Trimestre', 'Quarter'), p('Rio: entregas', 'Rio: deliveries'), p('Rio: atraso', 'Rio: late'), p('São Paulo: entregas', 'São Paulo: deliveries'), p('São Paulo: atraso', 'São Paulo: late')],
      rows: quarters.map((q) => [tick(q, lang), n(cell(q, 'RJ').delivered_orders), `${n(rate(q, 'RJ'), 1)}%`, n(cell(q, 'SP').delivered_orders), `${n(rate(q, 'SP'), 1)}%`]),
    }),
  },
  {
    title: { pt: 'Quanto o mesmo vendedor atrasa a mais para o Rio', en: 'How much more often the same seller is late to Rio' },
    sub: { pt: 'Diferença em pontos percentuais; a faixa sombreada é a margem de erro de 95%. Toque, passe o mouse ou use Tab para ver cada período', en: 'Difference in percentage points; the shaded band is the 95% margin of error. Tap, hover or press Tab to inspect each period' },
    Body: SameSeller,
    code: ANALYSIS,
    table: ({ p, n, s }) => ({
      head: [p('Período', 'Period'), p('Vendedores', 'Sellers'), p('Diferença', 'Difference'), p('Margem de 95%', '95% margin'), p('Pesando por pedidos', 'Weighted by orders')],
      rows: [
        [p('Dois trimestres ruins', 'Two bad quarters'), p04.in_episode] as const,
        [p('Resto do tempo', 'Rest of the time'), p04.outside_episode] as const,
        [p('Tudo junto', 'All together'), p04.overall] as const,
      ].map(([name, gap]) => [name, n(gap.sellers), s(gap.gap_pp, 2), `${s(gap.ci_low_pp, 2)} ${p('a', 'to')} ${s(gap.ci_high_pp, 2)}`, s(gap.weighted_gap_pp, 2)]),
    }),
  },
  {
    title: { pt: 'Atraso por destino, dentro e fora do período ruim', en: 'Late rate by destination, inside and outside the bad period' },
    sub: { pt: 'Entregas de vendedores de São Paulo', en: 'Deliveries from São Paulo sellers' },
    Body: OtherStates,
    code: ANALYSIS,
    table: ({ p, n, lang }) => ({
      head: [p('Destino', 'Destination'), p('Entregas no período ruim', 'Deliveries, bad period'), p('Atraso', 'Late'), p('Entregas no resto', 'Deliveries, rest'), p('Atraso', 'Late')],
      rows: p04.destinations.map((row) => [stateName(row.customer_state, lang), n(row.episode_orders), `${n(row.episode_late_pct, 1)}%`, n(row.reference_orders), `${n(row.reference_late_pct, 1)}%`]),
    }),
  },
]

const pt: Story = {
  question: 'Por que as entregas para o Rio atrasam tanto?',
  answer:
    'O atraso extra ficou quase todo entre outubro de 2017 e março de 2018. Fora disso, o Rio atrasa quase como São Paulo. O que causou aqueles meses, os dados não dizem.',
  data: 'Pedidos da Olist, vendedores de São Paulo',
  tools: 'SQL, dbt, Python, bootstrap',
  context: [
    'No [primeiro estudo desta série](retail-analytics), o corredor São Paulo–Rio apareceu como o caso estranho: muito volume, distância curta e 14% de atraso. Eu publiquei esse número como se fosse uma característica da rota.',
    'Depois percebi que a mesma média pode esconder duas histórias. Se a rota é lenta sempre, a saída é trocar de transportadora ou prometer mais prazo. Se foi um período ruim, mudar o contrato custa dinheiro e não resolve. Este projeto testa uma conclusão que era minha.',
  ],
  steps: [
    {
      question: 'O Rio atrasa mesmo mais que os outros?',
      text: [
        'Juntei as entregas feitas por vendedores de São Paulo e contei quantas chegaram depois do dia prometido. Entre os sete principais destinos, o Rio tem a pior taxa: 14%. Dentro do próprio estado, são 5%.',
        'Com esse número, a explicação natural é que a rota é ruim. Foi o que eu mesmo publiquei no primeiro estudo desta série.',
      ],
      found: 'Na média de dois anos, o Rio atrasa três vezes a taxa do próprio estado.',
      how: [
        'Parti de uma tabela com um pedido por linha, 99.441 ao todo, e fiquei com os que têm data de entrega.',
        'Subtraí o dia prometido do dia da entrega. Se o resultado é maior que zero, o pedido atrasou.',
        'Liguei cada pedido ao estado do vendedor e ao estado do cliente, e guardei só os que saem de São Paulo.',
        'Contei por destino. Para o Rio, 1.152 atrasos em 8.129 entregas: 1.152 ÷ 8.129 = 14,17%.',
        'Para dentro de São Paulo, 1.428 atrasos em 30.646 entregas: 4,66%.',
      ],
      notes: [
        { title: 'Por que dias, e não horas', text: 'A loja promete uma data. Entregar às 23h do dia combinado está no prazo. Comparar horários acusaria pedidos que chegaram no dia certo.' },
        { title: 'Por que desconfiei da média', text: 'Atrasar 14% todo mês e atrasar 4% quase sempre, com alguns meses perto de 30%, podem dar a mesma média. As duas situações pedem decisões opostas.' },
        { title: 'O que fica de fora', text: 'Pedidos com itens de vendedores em estados diferentes, porque não têm uma origem única. E pedidos sem data de entrega, porque não dá para saber se atrasaram.' },
        { title: 'A Bahia também é alta', text: 'São 13%, quase o mesmo do Rio. A diferença é que ela está longe. O Rio é vizinho de São Paulo, e por isso o número dele chama atenção.' },
      ],
      code: 'lateRule',
    },
    {
      question: 'Ele atrasa sempre, ou só às vezes?',
      text: [
        'Separei as mesmas entregas por trimestre. Se a rota fosse lenta por natureza, a linha do Rio ficaria acima da outra o tempo todo.',
        'Não fica. Em cinco dos sete trimestres, as duas andam entre 2% e 8%. No fim de 2017 o Rio salta para 25%, no começo de 2018 chega a 32%, e no trimestre seguinte já voltou a 5%.',
      ],
      found: 'O atraso tem começo e fim. Uma rota lenta por natureza não faria isso.',
      how: [
        'Agrupei os pedidos pelo trimestre da **compra**, e não da entrega.',
        'Para cada trimestre e destino, dividi atrasos por entregas. No quarto trimestre de 2017, foram 405 atrasos em 1.617 entregas para o Rio: 25%.',
        'No primeiro trimestre de 2018, 542 em 1.711: 32%. Nos dois juntos estão 947 dos 1.147 atrasos do Rio nesse gráfico, ou 83%.',
        'Deixei 2016 de fora, porque são só 18 entregas para o Rio. Um atraso ali mudaria a taxa em quase 6 pontos.',
      ],
      notes: [
        { title: 'Por que a data da compra', text: 'É na compra que o prazo é prometido. Pela data da entrega, um pacote muito atrasado cairia no trimestre seguinte e empurraria o problema para a frente.' },
        { title: 'Por que trimestre, e não mês', text: 'No começo de 2017 foram 417 entregas para o Rio em três meses. Dividir isso por mês faria a linha pular por causa de poucos pedidos.' },
        { title: 'O cuidado com essa divisão', text: 'Escolhi destacar os dois trimestres depois de ver a linha. A divisão descreve o que aconteceu, mas não vale como teste de uma hipótese.' },
        { title: 'São Paulo no fim da linha', text: 'No terceiro trimestre de 2018, quem atrasa mais é o próprio estado: 7,6%, contra 3,3% do Rio. Se a rota fosse o problema, isso não deveria acontecer.' },
      ],
      code: 'quarter',
    },
    {
      question: 'E se foram os vendedores que mudaram?',
      text: [
        'Talvez, naqueles meses, vendedores piores tenham começado a vender para o Rio. Para checar, comparei cada vendedor com ele mesmo: a taxa de atraso dele para o Rio menos a taxa dele para São Paulo.',
        'No período ruim, o mesmo vendedor atrasa 21 pontos a mais quando o destino é o Rio. No resto do tempo, menos de 1 ponto, e a margem de erro inclui zero.',
      ],
      found: 'A troca de vendedores, sozinha, não explica o salto: quem vendia para os dois lados também atrasou mais para o Rio.',
      how: [
        'Fiquei com pedidos de um vendedor só, para saber de quem é cada atraso.',
        'Para cada vendedor, calculei duas taxas: a do Rio e a de São Paulo. Exigi pelo menos 10 entregas em cada lado.',
        'Subtraí uma da outra. Um vendedor com 30% para o Rio e 8% para São Paulo entra com +22 pontos.',
        'Tirei a média entre vendedores, cada um valendo 1. Deu +21,36 no período ruim, com 69 vendedores, e +0,67 no resto, com 108.',
        'Para a margem de erro, sorteei os vendedores 2.000 vezes, com repetição, e refiz a média em cada sorteio. O intervalo cobre 95% dos resultados: de 18,29 a 24,28 e de −0,38 a 1,82.',
      ],
      notes: [
        { title: 'Por que cada vendedor vale 1', text: 'Se eu pesasse por pedidos, um vendedor gigante decidiria sozinho. Conferi do outro jeito também: pesando, dá 22,86 e 0,58. A história é a mesma.' },
        { title: 'Por que sortear vendedores, e não pedidos', text: 'Pedidos do mesmo vendedor se parecem. Tratar cada um como informação nova faria a margem parecer menor do que é.' },
        { title: 'Por que exigir 10 entregas', text: 'Com menos que isso, um único atraso mudaria a taxa em mais de 10 pontos. O corte vale para cada lado, separadamente.' },
        { title: 'O ponto fraco', text: 'Os 69 vendedores de um período não são exatamente os 108 do outro. A comparação reduz a dúvida sobre os vendedores, mas não a elimina.' },
      ],
      code: 'sellerBootstrap',
    },
    {
      question: 'Foi só com o Rio?',
      text: [
        'Comparei os sete principais destinos dentro e fora daqueles dois trimestres. Todos pioraram. A Bahia foi de 9% para 19% e Santa Catarina, de 5% para 16%.',
        'O Rio teve o maior salto, de 4% para 28%. As entregas dentro de São Paulo foram as que menos mudaram.',
      ],
      found: 'Alguma coisa atingiu as entregas de vários estados ao mesmo tempo, e o Rio sentiu mais.',
      how: [
        'Marquei cada pedido como “dentro” ou “fora” dos dois trimestres, pela data da compra.',
        'Somei entregas e atrasos por destino em cada parte. O Rio tem 3.328 entregas dentro e 4.703 fora.',
        'Calculei as duas taxas de cada destino e ordenei pela pior dentro do período.',
        'A diferença do Rio é de 24 pontos. A segunda maior, de Santa Catarina, é de 11. A de São Paulo, de 2.',
      ],
      notes: [
        { title: 'O que isso acrescenta', text: 'Se só o Rio tivesse piorado, a rota voltaria a ser a principal suspeita. Como os outros destinos pioraram juntos, o problema não ficou só nela.' },
        { title: 'O que pode ter sido', text: 'Volume de fim de ano, greve ou problema em uma transportadora são hipóteses razoáveis. Os dados não trazem nenhuma dessas informações, então não escolho uma.' },
        { title: 'Por que sete destinos', text: 'São os que têm mais entregas. O menor deles, a Bahia, ainda tem 906 pedidos dentro do período, o bastante para a taxa não depender de poucos casos.' },
        { title: 'Por que o Rio ainda se destaca', text: 'Mesmo com o problema geral, ele piorou mais que o dobro do segundo colocado. Existe algo específico do Rio naqueles meses que estes dados não mostram.' },
      ],
      code: 'periodSplit',
    },
  ],
  conclusion: 'A média escondia um período ruim. Fora dele, a rota São Paulo–Rio atrasa quase o mesmo que as entregas dentro do estado.',
  would: [
    'Não trocaria a transportadora com base nessa média. Primeiro procuraria o que mudou entre outubro de 2017 e março de 2018.',
    'Também mudaria o indicador: acompanharia o atraso por rota e por trimestre, para um salto desses aparecer na hora.',
  ],
  change: 'Um novo salto no Rio, sem os outros estados piorarem juntos. Ou o nome da transportadora de cada pedido, mostrando que a mesma empresa aparece nos atrasos dos dois trimestres.',
  limits: [
    'Escolhi os dois trimestres depois de ver o gráfico. A divisão descreve o que houve, mas não serve como teste de uma hipótese.',
    'Os 69 vendedores dentro do período não são exatamente os mesmos 108 de fora.',
    'Não há transportadora nem registro de incidentes, então a causa fica em aberto.',
  ],
  path: [
    { table: 'fct_orders', size: '99.441 linhas', why: 'Um pedido por linha. O atraso é contado em dias inteiros, porque a promessa feita ao cliente é uma data.' },
    { table: 'mart_seller_route_quarter', size: '32.436 linhas', why: 'Vendedor, estado de destino e trimestre da compra. É nessa data que o prazo foi prometido.' },
    { table: 'analyse.py', size: '69 e 108 vendedores', why: 'Entram vendedores com ao menos 10 entregas em cada estado, dentro e fora do período.' },
  ],
}

const en: Story = {
  question: 'Why are deliveries to Rio late so often?',
  answer:
    'Almost all of the extra delay happened between October 2017 and March 2018. Outside those months, Rio is late about as often as São Paulo. What caused them, the data do not say.',
  data: 'Olist orders, São Paulo sellers',
  tools: 'SQL, dbt, Python, bootstrap',
  context: [
    'In the [first study of this series](retail-analytics), the São Paulo–Rio lane stood out: high volume, a short distance and 14% of deliveries late. I published that number as if it were a trait of the route.',
    'Then I realised the same average can hide two stories. If the route is always slow, the answer is another carrier or a longer promise. If it was one bad period, changing the contract costs money and fixes nothing. This project tests a conclusion that was mine.',
  ],
  steps: [
    {
      question: 'Is Rio really later than the others?',
      text: [
        'I took the deliveries made by São Paulo sellers and counted how many arrived after the promised day. Among the seven main destinations, Rio has the worst rate: 14%. Within São Paulo itself, it is 5%.',
        'With that number, the natural explanation is a bad route. It is what I published myself in the first study of this series.',
      ],
      found: 'Averaged over two years, Rio is late three times as often as São Paulo itself.',
      how: [
        'I started from a table with one order per row, 99,441 in total, and kept those with a delivery date.',
        'I subtracted the promised day from the delivery day. Above zero, the order was late.',
        'I matched each order to the state of its seller and of its customer, and kept only those leaving São Paulo.',
        'I counted by destination. For Rio, 1,152 late in 8,129 deliveries: 1,152 ÷ 8,129 = 14.17%.',
        'Within São Paulo, 1,428 late in 30,646 deliveries: 4.66%.',
      ],
      notes: [
        { title: 'Why days and not hours', text: 'The store promises a date. Arriving at 11 pm on the agreed day is on time. Comparing clock times would blame orders that came on the right day.' },
        { title: 'Why I doubted the average', text: 'Being late 14% every month, and being late 4% almost always with a few months near 30%, can give the same average. The two call for opposite decisions.' },
        { title: 'What is left out', text: 'Orders with items from sellers in different states, which have no single origin. And orders without a delivery date, since there is no way to know if they were late.' },
        { title: 'Bahia is high too', text: 'It is 13%, almost the same as Rio. The difference is that Bahia is far away. Rio is next to São Paulo, which is what makes its number stand out.' },
      ],
      code: 'lateRule',
    },
    {
      question: 'Is it always late, or only sometimes?',
      text: [
        'I split the same deliveries by quarter. If the route were slow by nature, the Rio line would sit above the other one all the time.',
        'It does not. In five of the seven quarters, both stay between 2% and 8%. In late 2017 Rio jumps to 25%, reaches 32% in early 2018, and is back to 5% in the next quarter.',
      ],
      found: 'The delay has a beginning and an end. A route that is slow by nature would not do that.',
      how: [
        'I grouped orders by the quarter of the **purchase**, not of the delivery.',
        'For each quarter and destination, I divided late orders by deliveries. In the last quarter of 2017, 405 of 1,617 deliveries to Rio were late: 25%.',
        'In the first quarter of 2018, 542 of 1,711: 32%. Together they hold 947 of the 1,147 late Rio orders in this chart, or 83%.',
        'I left 2016 out, because it has only 18 deliveries to Rio. One late order there would move the rate by almost 6 points.',
      ],
      notes: [
        { title: 'Why the purchase date', text: 'The promise is made at purchase. By delivery date, a very late parcel would fall into the next quarter and push the problem forward.' },
        { title: 'Why quarters and not months', text: 'Early 2017 had 417 deliveries to Rio in three months. Splitting that by month would make the line jump because of a few orders.' },
        { title: 'A caution about this split', text: 'I chose to highlight the two quarters after seeing the line. The split describes what happened, but it is not a test of a hypothesis.' },
        { title: 'São Paulo at the end of the line', text: 'In the third quarter of 2018, São Paulo itself is later: 7.6%, against 3.3% for Rio. If the route were the problem, that should not happen.' },
      ],
      code: 'quarter',
    },
    {
      question: 'What if the sellers changed?',
      text: [
        'Perhaps worse sellers started selling to Rio in those months. To check, I compared each seller with itself: its late rate to Rio minus its late rate to São Paulo.',
        'In the bad period, the same seller is late 21 points more often when the destination is Rio. The rest of the time, less than 1 point, and the margin of error includes zero.',
      ],
      found: 'A change of sellers alone does not explain the jump: those who sold to both sides were also later to Rio.',
      how: [
        'I kept orders with a single seller, so each delay has one owner.',
        'For each seller, I computed two rates: Rio and São Paulo. I required at least 10 deliveries on each side.',
        'I subtracted one from the other. A seller with 30% to Rio and 8% to São Paulo counts as +22 points.',
        'I averaged across sellers, each counting once. It gave +21.36 in the bad period, with 69 sellers, and +0.67 the rest of the time, with 108.',
        'For the margin of error, I drew the sellers 2,000 times with replacement and recomputed the average each time. The interval covers 95% of the results: 18.29 to 24.28, and −0.38 to 1.82.',
      ],
      notes: [
        { title: 'Why each seller counts once', text: 'If I weighted by orders, one huge seller would decide alone. I checked that way too: weighted, it is 22.86 and 0.58. The story is the same.' },
        { title: 'Why draw sellers and not orders', text: 'Orders from one seller look alike. Treating each as new information would make the margin look smaller than it is.' },
        { title: 'Why require 10 deliveries', text: 'With fewer, a single late order would move the rate by more than 10 points. The cut applies to each side separately.' },
        { title: 'The weak point', text: 'The 69 sellers of one period are not exactly the 108 of the other. The comparison reduces the doubt about sellers; it does not remove it.' },
      ],
      code: 'sellerBootstrap',
    },
    {
      question: 'Was it only Rio?',
      text: [
        'I compared the seven main destinations inside and outside those two quarters. All of them got worse. Bahia went from 9% to 19% and Santa Catarina from 5% to 16%.',
        'Rio had the largest jump, from 4% to 28%. Deliveries within São Paulo changed the least.',
      ],
      found: 'Something hit deliveries to several states at the same time, and Rio felt it most.',
      how: [
        'I marked each order as inside or outside the two quarters, by purchase date.',
        'I added up deliveries and late orders by destination in each part. Rio has 3,328 deliveries inside and 4,703 outside.',
        'I computed both rates for each destination and sorted by the worst one inside the period.',
        'The difference for Rio is 24 points. The second largest, Santa Catarina, is 11. São Paulo is 2.',
      ],
      notes: [
        { title: 'What this adds', text: 'If only Rio had got worse, the route would again be the main suspect. Since other destinations got worse together, the problem was not only there.' },
        { title: 'What it may have been', text: 'Year-end volume, a strike or trouble at one carrier are reasonable guesses. The data contain none of this, so I do not pick one.' },
        { title: 'Why seven destinations', text: 'They have the most deliveries. The smallest, Bahia, still has 906 orders inside the period, enough for the rate not to depend on a few cases.' },
        { title: 'Why Rio still stands out', text: 'Even within a general problem, it got worse by more than twice the runner-up. Something specific to Rio happened in those months that these data do not show.' },
      ],
      code: 'periodSplit',
    },
  ],
  conclusion: 'The average was hiding one bad period. Outside it, the São Paulo–Rio lane is late about as often as deliveries within São Paulo.',
  would: [
    'I would not change carriers because of this average. First I would look for what changed between October 2017 and March 2018.',
    'I would also change the metric: track lateness by lane and by quarter, so a jump like this shows up at once.',
  ],
  change: 'A new jump in Rio without the other states getting worse. Or the name of the carrier on each order, showing the same company behind the late ones in both quarters.',
  limits: [
    'I chose the two quarters after seeing the chart. The split describes what happened, but it is not a test of a hypothesis.',
    'The 69 sellers inside the period are not exactly the same 108 outside it.',
    'There is no carrier and no incident log, so the cause stays open.',
  ],
  path: [
    { table: 'fct_orders', size: '99,441 rows', why: 'One order per row. Lateness is counted in whole days, because the promise made to the customer is a date.' },
    { table: 'mart_seller_route_quarter', size: '32,436 rows', why: 'Seller, destination state and purchase quarter. That date is when the delivery was promised.' },
    { table: 'analyse.py', size: '69 and 108 sellers', why: 'Sellers with at least 10 deliveries to each state, inside and outside the period.' },
  ],
}

export const story: StoryModule['story'] = { pt, en }
export { figures }
export const dataFile = 'web/src/data/p04.json'
export const links: StoryModule['links'] = [
  { label: { pt: 'Análise', en: 'Analysis' }, path: ANALYSIS },
  { label: { pt: 'Modelo SQL', en: 'SQL model' }, path: 'projects/01-retail-analytics/dbt_project/models/marts/mart_seller_route_quarter.sql' },
  { label: { pt: 'Decisão', en: 'Decision' }, path: 'docs/decisions/0009-a-route-effect-must-survive-seller-and-period.md' },
]
