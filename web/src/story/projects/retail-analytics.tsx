import { useState } from 'react'
import { p01 } from '../../data/p01'
import { Choice, HLine, Legend, Plot, Reading, Split, Text, Tip, below, tone, useFig } from '../figures/kit'
import { STATE_GRID, stateName } from '../figures/states'
import type { Both, FigDef, Story, StoryModule } from '../types'

const MARTS = 'projects/01-retail-analytics/dbt_project/models/marts/'
const LANE_MODEL = `${MARTS}mart_late_delivery_by_lane.sql`

function JoinExample() {
  const { p } = useFig()
  const head = [p('pedido', 'order'), p('item', 'item'), p('pagamento', 'payment')]
  const [book, pen] = [p('livro', 'book'), p('caneta', 'pen')]
  const [card, voucher] = [p('cartão R$ 60', 'card R$ 60'), p('vale R$ 40', 'voucher R$ 40')]
  return (
    <div className="p1-join">
      <div>
        <p className="s-sub">{p('Juntando direto: 4 linhas, R$ 200', 'Joining directly: 4 rows, R$ 200')}</p>
        <table>
          <thead><tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
          <tbody>
            {[[book, card], [book, voucher], [pen, card], [pen, voucher]].map(([item, payment], i) => (
              <tr key={item + payment} className={i > 1 ? 'p1-extra' : undefined}>
                <td>A</td>
                <td>{item}</td>
                <td style={i > 1 ? { color: tone('sel') } : undefined}>{payment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div>
        <p className="s-sub">{p('Somando antes: 1 linha, R$ 100', 'Adding up first: 1 row, R$ 100')}</p>
        <table>
          <thead><tr>{[head[0], p('itens', 'items'), p('pago', 'paid')].map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
          <tbody><tr><td>A</td><td>2</td><td>R$ 100</td></tr></tbody>
        </table>
      </div>
    </div>
  )
}

function TwoRules() {
  const { p } = useFig()
  // Axis from 6 pm on Dec 11 to midnight on Dec 13, in hours after the promise.
  const X = (hour: number) => ((hour + 6) / 36) * 100
  const rule = (top: number, name: string, limit: number, verdict: string, late: boolean) => (
    <div key={name}>
      <span className="p1-rule" style={{ top: `${top}%` }}>
        {name} <b style={late ? { color: tone('sel') } : undefined}>{verdict}</b>
      </span>
      <i className="p1-ok s-growx" style={{ width: `${X(limit)}%`, top: `calc(${top}% + 34px)` }} />
      <i className="p1-out" style={{ left: `calc(${X(limit)}% + 2px)`, top: `calc(${top}% + 34px)` }} />
      <i className="p1-parcel" style={{ left: `${X(0.06)}%`, top: `calc(${top}% + 39px)`, background: tone(late ? 'sel' : 'mark') }} />
    </div>
  )
  return (
    <>
      <Legend items={[[p('Dentro do prazo', 'Within the promise'), 'mark']]} />
      <Plot
        h={130}
        pad={[4, 6, 28, 2]}
        label={p(
          'Um pedido prometido para 12 de dezembro e entregue às 00:03 do dia 12. Pela regra antiga, atrasado; pela nova, no prazo.',
          'An order promised for December 12 and delivered at 00:03 on the 12th. Late under the old rule, on time under the new one.',
        )}
      >
        {rule(0, p('Regra antiga, pelo horário:', 'Old rule, by the clock:'), 0, p('atrasado', 'late'), true)}
        {rule(50, p('Regra nova, pelo dia:', 'New rule, by the day:'), 24, p('no prazo', 'on time'), false)}
        <Text x={X(0)} y={below(6)} v="t" soft>{p('12 dez, 0h', 'Dec 12, 0:00')}</Text>
        <Text x={X(24)} y={below(6)} v="t" soft>{p('13 dez, 0h', 'Dec 13, 0:00')}</Text>
      </Plot>
      <p className="p1-change">
        <span>{p('Entregas atrasadas', 'Late deliveries')}</span>
        <b>{p('8,11%', '8.11%')}</b>→<b>{p('6,77%', '6.77%')}</b>
      </p>
    </>
  )
}

const buckets = p01.deliveryBuckets.slice(0, 4)
const bucketName: Both[] = [
  { pt: 'No prazo', en: 'On time' },
  { pt: 'Até 7 dias', en: 'Up to 7 days' },
  { pt: '8 a 14 dias', en: '8 to 14 days' },
  { pt: 'Mais de 14 dias', en: 'Over 14 days' },
]

function LowScores() {
  const { p, n, lang } = useFig()
  return (
    <Plot
      h={220}
      pad={[22, 4, 42, 46]}
      interactive
      label={p(
        'Pedidos com nota 1 ou 2: 9% no prazo, 49% com até 7 dias de atraso, 80% de 8 a 14 dias e 78% com mais de 14.',
        'Orders scored 1 or 2: 9% on time, 49% up to 7 days late, 80% from 8 to 14 days and 78% over 14.',
      )}
    >
      {[0, 25, 50, 75, 100].map((v) => (
        <div key={v}>
          <HLine y={100 - v} strong={v === 0} />
          <Text x="-10px" y={100 - v} at="r" soft>{v}%</Text>
        </div>
      ))}
      {buckets.map((bucket, i) => {
        const x = (i + 0.5) * 25
        const v = bucket.pct_review_score_le2
        return (
          <div key={bucket.delivery_bucket}>
            <i className="s-col-bar s-growy" style={{ left: `${x - 8}%`, width: '16%', height: `${v}%`, background: tone(i === 1 ? 'sel' : 'ctx') }} />
            <Text x={x} y={`calc(${100 - v}% - 7px)`} v="b" strong size={18}>{n(v)}%</Text>
            <Text x={x} y={below(9)} v="t" strong={i === 1} soft={i !== 1} style={{ whiteSpace: 'normal', textAlign: 'center', width: '24%' }}>{bucketName[i][lang]}</Text>
          </div>
        )
      })}
      {buckets.map((bucket, i) => (
        <Tip
          key={bucket.delivery_bucket}
          x={i * 25}
          w={25}
          side={i === 0 ? 'l' : i === 3 ? 'r' : 'c'}
          lines={[bucketName[i][lang], `${p('Nota média', 'Average score')}: ${n(bucket.avg_review_score, 2)}`, `${n(bucket.reviewed_orders)} ${p('avaliações', 'reviews')}`]}
        />
      ))}
    </Plot>
  )
}

const fromSP = p01.lanes.filter((lane) => lane.seller_state === 'SP')
const byState = Object.fromEntries(fromSP.map((lane) => [lane.customer_state, lane]))
const shade = (rate: number) => (rate < 7 ? 10 : rate < 11 ? 36 : rate < 15 ? 80 : 100)
const promiseText: Both[] = [
  { pt: 'Este é o atraso real, com o prazo que a loja prometeu.', en: 'This is the real late rate, with the promise the store made.' },
  {
    pt: 'Com 3 dias a mais de prazo, as mesmas entregas atrasariam menos: no Rio, de 14% para 12%. O pacote chega no mesmo dia; muda a promessa.',
    en: 'With 3 more days promised, the same deliveries would be late less often: in Rio, from 14% to 12%. The parcel arrives on the same day; the promise changes.',
  },
  {
    pt: 'Com 7 dias a mais, o Rio cairia para 8% e Alagoas, para 12%. Prometer mais reduz o atraso, mas pode espantar o cliente na compra.',
    en: 'With 7 more days, Rio would drop to 8% and Alagoas to 12%. A longer promise lowers the late rate, but may scare the customer away at checkout.',
  },
]

function StateMap() {
  const { p, n, lang } = useFig()
  const [extra, setExtra] = useState(0)
  const [state, setState] = useState('RJ')
  const rate = (code: string) => {
    const lane = byState[code]
    return [lane.late_pct, lane.late_pct_if_promise_plus3, lane.late_pct_if_promise_plus7][extra]
  }
  const lane = byState[state]
  return (
    <Split
      side={
        <>
          <Choice
            label={p('Simular um prazo maior', 'Simulate a longer promise')}
            options={[p('Prazo atual', 'As promised'), p('+ 3 dias', '+ 3 days'), p('+ 7 dias', '+ 7 days')]}
            value={extra}
            onChange={setExtra}
          />
          <Reading>{promiseText[extra][lang]}</Reading>
          <div className="p1-state">
            <strong>{stateName(state, lang)}</strong>
            <dl>
              <dt>{p('Entregas', 'Deliveries')}</dt>
              <dd>{n(lane.delivered_orders)}</dd>
              <dt>{p('Atrasadas', 'Late')}</dt>
              <dd>{n(rate(state), 1)}%</dd>
              <dt>{p('Prazo prometido', 'Promised time')}</dt>
              <dd>{n(lane.promised_days + [0, 3, 7][extra])} {p('dias', 'days')}</dd>
              <dt>{p('Tempo real, em média', 'Real time, on average')}</dt>
              <dd>{n(lane.avg_delivery_days)} {p('dias', 'days')}</dd>
            </dl>
          </div>
        </>
      }
    >
      <div className="p1-map" role="group" aria-label={p('Estados de destino', 'Destination states')}>
        {Object.entries(STATE_GRID).map(([code, [col, row]]) => {
          const place = { gridColumn: col + 1, gridRow: row + 1 }
          if (!byState[code]) return <span key={code} style={place}>{code}</span>
          const tint = shade(rate(code))
          return (
            <button
              key={code}
              type="button"
              aria-pressed={code === state}
              onClick={() => setState(code)}
              style={{ ...place, background: `color-mix(in srgb, ${tone('sel')} ${tint}%, var(--s-up))`, color: tint > 50 ? 'var(--s-on-sel)' : undefined }}
            >
              <b>{code}</b>{' '}
              {n(rate(code), 1)}%
              <span className="sr-only">, {stateName(code, lang)}</span>
            </button>
          )
        })}
      </div>
      <div className="s-legend">
        {([[10, p('até 7% atrasam', 'up to 7% late')], [36, p('7% a 11%', '7% to 11%')], [80, p('11% a 15%', '11% to 15%')], [100, p('acima de 15%', 'over 15%')]] as const).map(([tint, text]) => (
          <span key={tint}>
            <i style={{ width: 22, background: `color-mix(in srgb, ${tone('sel')} ${tint}%, var(--s-up))` }} />
            {text}
          </span>
        ))}
      </div>
    </Split>
  )
}

const figures: FigDef[] = [
  {
    title: { pt: 'O mesmo pedido de R$ 100, juntado de dois jeitos', en: 'The same R$ 100 order, joined in two ways' },
    sub: { pt: 'Exemplo inventado para mostrar o problema', en: 'Invented example to show the problem' },
    Body: JoinExample,
  },
  {
    title: { pt: 'Um pedido prometido para 12 de dezembro', en: 'An order promised for December 12' },
    sub: { pt: 'Exemplo ilustrativo de entrega e o efeito real das duas regras nas 96.476 entregas', en: 'Illustrative delivery example and the real effect of both rules on the 96,476 deliveries' },
    Body: TwoRules,
    code: 'docs/decisions/0003-lateness-in-whole-days.md',
    table: ({ p, n }) => ({
      head: [p('Regra', 'Rule'), p('Atrasados', 'Late'), p('Entregas', 'Deliveries'), p('Taxa', 'Rate')],
      rows: [
        [p('Pelo horário', 'By the clock'), n(7827), n(p01.deliverySummary.delivered_orders), `${n(8.11, 2)}%`],
        [p('Pelo dia', 'By the day'), n(p01.deliverySummary.late_orders), n(p01.deliverySummary.delivered_orders), `${n(p01.deliverySummary.late_pct, 2)}%`],
      ],
    }),
  },
  {
    title: { pt: 'Clientes que deram nota 1 ou 2', en: 'Customers who gave a score of 1 or 2' },
    sub: { pt: 'Entre quem avaliou, conforme o atraso da entrega', en: 'Among those who reviewed, by how late the delivery was' },
    Body: LowScores,
    code: `${MARTS}mart_delivery_performance.sql`,
    table: ({ p, n, lang }) => ({
      head: [p('Entrega', 'Delivery'), p('Pedidos', 'Orders'), p('Avaliados', 'Reviewed'), p('Nota 1 ou 2', 'Score 1 or 2'), p('Nota média', 'Average score')],
      rows: buckets.map((b, i) => [bucketName[i][lang], n(b.orders), n(b.reviewed_orders), `${n(b.pct_review_score_le2, 1)}%`, n(b.avg_review_score, 2)]),
    }),
  },
  {
    title: { pt: 'Atraso por estado de destino', en: 'Late rate by destination state' },
    sub: { pt: 'Entregas que saem de São Paulo. Escolha um estado ou simule um prazo maior', en: 'Deliveries leaving São Paulo. Pick a state or simulate a longer promise' },
    note: { pt: 'Tracejado: menos de 250 entregas.', en: 'Dashed: fewer than 250 deliveries.' },
    Body: StateMap,
    wide: true,
    split: true,
    code: LANE_MODEL,
    table: ({ p, n, lang }) => ({
      head: [p('Destino', 'Destination'), p('Entregas', 'Deliveries'), p('Atraso', 'Late'), p('Com + 3 dias', 'With + 3 days'), p('Com + 7 dias', 'With + 7 days'), p('Metade chega em', 'Half arrive in'), p('9 em 10 chegam em', '9 in 10 arrive in')],
      rows: [...fromSP]
        .sort((a, b) => b.late_pct - a.late_pct)
        .map((l) => [stateName(l.customer_state, lang), n(l.delivered_orders), `${n(l.late_pct, 1)}%`, `${n(l.late_pct_if_promise_plus3, 1)}%`, `${n(l.late_pct_if_promise_plus7, 1)}%`, `${n(l.p50_delivery_days, 1)} ${p('dias', 'days')}`, `${n(l.p90_delivery_days, 1)} ${p('dias', 'days')}`]),
    }),
  },
]

const pt: Story = {
  question: 'Onde a entrega falha, e quanto isso pesa na nota?',
  answer:
    'Das 96.476 entregas da Olist (2016–2018), 6,77% chegaram depois do dia prometido, e a taxa muda muito entre estados. Com até uma semana de atraso, metade de quem avalia dá nota 1 ou 2 — associação forte, mas sem provar causa nem mostrar transportadora.',
  data: '99.441 pedidos da Olist, 2016 a 2018',
  tools: 'PostgreSQL, dbt, SQL, Python',
  context: [
    'A Olist conecta pequenos vendedores a grandes sites de compra e publicou os dados de 99.441 pedidos. São nove tabelas: pedidos, itens, pagamentos, avaliações, produtos, vendedores, clientes, localização e categorias.',
    'Comecei por aqui porque os outros três projetos de e-commerce dependem dessas tabelas estarem certas. O trabalho foi transformar arquivos brutos em tabelas testadas e, com elas, responder o que anda junto com a satisfação do cliente.',
  ],
  steps: [
    {
      question: 'Dá para usar os dados como vieram?',
      text: [
        'A Olist publicou 99.441 pedidos em nove tabelas. Um pedido pode ter vários itens, vários pagamentos e mais de uma avaliação, cada um em uma tabela.',
        'Juntar tudo direto parece funcionar e não dá erro nenhum. Só que as linhas se multiplicam e o valor vendido sai errado. Por isso somo cada tabela por pedido antes de juntar.',
      ],
      found: 'Somando antes de juntar, cada pedido ocupa uma linha e o valor fecha.',
      how: [
        'Carreguei os arquivos como texto, sem converter nada na chegada.',
        'Em uma etapa separada, converti datas e valores. Célula vazia vira “sem valor”, nunca zero.',
        'Agrupei itens (112.650 linhas), pagamentos (103.886) e avaliações (99.224) por pedido.',
        'Só então juntei com a tabela de pedidos. As 315.760 linhas viraram 99.441.',
        'Um teste confere que nenhum pedido aparece duas vezes. Se aparecer, tudo para.',
      ],
      notes: [
        { title: 'Por que tudo entra como texto', text: 'Os arquivos têm células vazias. Se o banco tentasse converter na chegada, travaria ou esconderia o problema. A conversão acontece em um lugar só, com regra para o vazio.' },
        { title: 'Qual avaliação vale', text: 'São 547 pedidos com mais de uma. Fico com a mais recente, porque é a última palavra do cliente. Pegar a maior nota deixaria o resultado mais bonito.' },
        { title: 'Outra armadilha', text: 'O campo `customer_id` muda a cada pedido. Quem usa esse campo conclui que ninguém compra duas vezes. O certo é `customer_unique_id`.' },
        { title: 'De onde vem o valor', text: 'Da tabela de pagamentos, a única que registra o que foi cobrado. Um pedido não tem pagamento nenhum, e fica sem valor em vez de zero.' },
      ],
      code: 'oneRowPerOrder',
    },
    {
      question: 'O que conta como atraso?',
      text: [
        'Minha primeira regra comparava o horário da entrega com o prazo, e um teste acusou seis pedidos contraditórios. Fui olhar: tinham chegado minutos depois da meia-noite do próprio dia prometido.',
        'O prazo está gravado como meia-noite nos 99.441 pedidos. É uma data, não um horário. Comparando só o dia, 1.292 pedidos deixam de contar como atrasados.',
      ],
      found: 'A taxa de atraso caiu de 8,11% para 6,77% das entregas.',
      how: [
        'A primeira versão marcava 7.827 atrasos em 96.476 entregas, ou 8,11%.',
        'Um teste procurava pedidos marcados como atrasados com zero ou menos dias de atraso. Deveria voltar vazio e voltou com seis linhas.',
        'Os seis tinham chegado de 216 a 349 segundos depois da meia-noite. Arredondado, o atraso virava 0,00 dia.',
        'Medi a coluna inteira: 99.441 prazos, um único horário, 00:00:00. As entregas têm horário de verdade.',
        'Passei a subtrair datas. São 6.535 atrasos: 6.535 ÷ 96.476 = 6,77%. A diferença, 1.292, são pedidos entregues no dia certo.',
      ],
      notes: [
        { title: 'Por que não corrigi só o teste', text: 'Ele falhou porque eu arredondava os dias de atraso. Tirar o arredondamento bastaria para ele passar, mas a regra continuaria errada para 1.292 pedidos.' },
        { title: 'O que mudou depois', text: 'Todos os projetos de e-commerce deste site usam a regra do dia. A decisão está registrada com os números de antes e de depois.' },
        { title: 'O que essa regra não vê', text: 'Quem recebe às 23h do dia prometido conta como pontual, mesmo que tenha esperado o dia todo. O dado não permite saber.' },
        { title: 'Quem fica de fora', text: 'Pedidos cancelados, em aberto ou sem data de entrega. Eles não têm como ser pontuais nem atrasados.' },
      ],
      code: 'lateTest',
    },
    {
      question: 'O cliente se importa com o atraso?',
      text: [
        'Entre quem avaliou, 9% dos que receberam no prazo deram nota 1 ou 2. Com até uma semana de atraso, já são 49%. Depois disso, perto de 80%.',
        'O salto maior está na primeira semana. Depois de oito dias a insatisfação já chegou ao teto, e atrasar mais quase não muda a nota.',
      ],
      found: 'Atraso e nota baixa andam juntos, e o maior salto já aparece na primeira semana.',
      how: [
        'Separei as entregas em quatro faixas: no prazo, até 7 dias, de 8 a 14 e mais de 14.',
        'Em cada faixa, contei só os pedidos com avaliação. No prazo, são 89.448 de 89.941.',
        'Dividi as notas 1 e 2 pelo total de avaliações da faixa: 9,3%, 49,4%, 80,1% e 78,4%.',
        'Conferi pela média das notas, que conta a mesma história: 4,29, 2,72, 1,67 e 1,72.',
      ],
      notes: [
        { title: 'Isso prova que o atraso causa a nota?', text: 'Não. Um pedido problemático pode atrasar e também vir errado. O que os dados mostram é que as duas coisas aparecem juntas, com muita força.' },
        { title: 'Por que nota 1 ou 2, e não a média', text: 'A média esconde a forma. Dizer que metade dos clientes ficou insatisfeita é mais direto do que dizer que a nota caiu para 2,7.' },
        { title: 'Quem não avaliou', text: 'Fica fora desta conta. São poucos: menos de 4% em cada faixa.' },
        { title: 'A última faixa cai um pouco', text: 'De 80% para 78%. Com 1.335 avaliações, essa diferença é pequena demais para significar melhora.' },
      ],
      code: 'latestReview',
    },
    {
      question: 'Onde o atraso se concentra?',
      text: [
        'Fixei a origem em São Paulo, de onde sai a maior parte das vendas, e comparei os destinos. O Paraná atrasa 4%. Alagoas, 24%.',
        'Destinos mais distantes tendem a atrasar mais, mas não sempre. O Rio fica ao lado e atrasa 14%, quase três vezes a taxa de Minas Gerais.',
      ],
      found: 'O Rio é o caso estranho: muito volume, vizinho de São Paulo e 14% de atraso.',
      how: [
        'Para cada pedido, descobri o estado do vendedor e o do cliente. Os que têm vendedores em mais de um estado ficaram de fora.',
        'Agrupei por par de estados, com o número de entregas sempre ao lado da taxa.',
        'Para simular um prazo maior, contei quantos pedidos ainda atrasariam se a promessa tivesse 3 ou 7 dias a mais.',
        'No Rio, metade das entregas chega em até 12,8 dias, perto dos 10,8 de Minas. Mas 1 em cada 10 passa de 31 dias, contra 20,8 em Minas.',
      ],
      notes: [
        { title: 'O que essa última conta revela', text: 'A entrega comum para o Rio não é lenta. O problema está em uma parte dos pacotes que demora muito. Foi essa pista que levou ao projeto [Atraso São Paulo–Rio](route-or-period).' },
        { title: 'Por que mostro o número de entregas', text: 'Um estado com 12 entregas e 3 atrasos teria 25% e lideraria por acaso. Só pinto estados com pelo menos 250 entregas.' },
        { title: 'O que a simulação não diz', text: 'O pacote chega no mesmo dia; muda só a promessa. Ela não mede quantos clientes desistiriam da compra com um prazo maior.' },
        { title: 'O vendedor ou o caminho?', text: 'O tempo até despachar é parecido em todos os destinos, de 3 a 4 dias. O que muda é o tempo na estrada: 4,8 dias dentro de São Paulo e 12,9 até o Rio.' },
      ],
      code: 'promise',
    },
  ],
  conclusion: 'O atraso pesa logo na primeira semana e se concentra em alguns destinos. O corredor São Paulo–Rio é onde eu olharia primeiro.',
  would: [
    'Começaria pelo Rio: são 8.129 entregas, mais do que São Paulo envia para todo o Nordeste. O projeto [Atraso São Paulo–Rio](route-or-period) continua daqui.',
    'Não proporia um programa de fidelidade com esses dados. Quase 97% dos clientes compraram uma vez só, e não há custo para saber se compensa.',
  ],
  change: 'Saber qual transportadora levou cada pacote. Se os atrasos longos fossem de uma só empresa, o problema deixaria de ser do destino.',
  limits: [
    'Nota baixa e atraso andam juntos, mas isso não prova que o atraso causou a nota.',
    'Não há transportadora, custo, margem nem reembolso.',
    'O conjunto termina em outubro de 2018. Quem voltaria a comprar depois disso aparece como cliente de uma compra só.',
  ],
  path: [
    { table: 'order_items, order_payments, order_reviews', size: '315.760 linhas', why: 'Agregadas por pedido antes de juntar. O contrário multiplicaria linhas sem dar erro.' },
    { table: 'fct_orders', size: '99.441 linhas', why: 'Um pedido por linha, com atraso, nota e valor. Um teste garante a chave única a cada execução.' },
    { table: 'mart_late_delivery_by_lane', size: '408 linhas', why: 'Um par de estados por linha, com o número de entregas ao lado da taxa.' },
  ],
}

const en: Story = {
  question: 'Where does delivery fail, and how much does it weigh on the score?',
  answer:
    'Of 96,476 Olist deliveries (2016–2018), 6.77% arrived after the promised day, and the rate varies widely across states. With up to a week of delay, half of those who review give a 1 or 2 — a strong association, without proving cause or naming carriers.',
  data: '99,441 Olist orders, 2016 to 2018',
  tools: 'PostgreSQL, dbt, SQL, Python',
  context: [
    'Olist connects small sellers to large shopping sites and published the data of 99,441 orders. There are nine tables: orders, items, payments, reviews, products, sellers, customers, location and categories.',
    'I started here because the other three e-commerce projects depend on these tables being right. The work was to turn raw files into tested tables and use them to answer what goes along with customer satisfaction.',
  ],
  steps: [
    {
      question: 'Can the data be used as they came?',
      text: [
        'Olist published 99,441 orders in nine tables. One order can have several items, several payments and more than one review, each in its own table.',
        'Joining everything directly seems to work and raises no error. But rows multiply and the amount sold comes out wrong. So I add up each table by order before joining.',
      ],
      found: 'Adding up before joining, each order takes one row and the amount matches.',
      how: [
        'I loaded the files as text, converting nothing on arrival.',
        'In a separate stage, I converted dates and amounts. An empty cell becomes “no value”, never zero.',
        'I grouped items (112,650 rows), payments (103,886) and reviews (99,224) by order.',
        'Only then did I join them to the orders table. The 315,760 rows became 99,441.',
        'A test checks that no order appears twice. If one does, everything stops.',
      ],
      notes: [
        { title: 'Why everything enters as text', text: 'The files have empty cells. If the database tried to convert on arrival, it would crash or hide the problem. Conversion happens in one place, with a rule for empty values.' },
        { title: 'Which review counts', text: 'There are 547 orders with more than one. I keep the latest, because it is the customer’s last word. Taking the highest score would flatter the result.' },
        { title: 'Another trap', text: 'The field `customer_id` changes with every order. Using it leads to the conclusion that nobody buys twice. The right one is `customer_unique_id`.' },
        { title: 'Where the amount comes from', text: 'From the payments table, the only one that records what was charged. One order has no payment at all, and it is left without a value instead of zero.' },
      ],
      code: 'oneRowPerOrder',
    },
    {
      question: 'What counts as late?',
      text: [
        'My first rule compared the delivery time with the promise, and a test flagged six contradictory orders. I looked at them: they had arrived minutes after midnight on the promised day itself.',
        'The promise is stored as midnight in all 99,441 orders. It is a date, not a time. Comparing only the day, 1,292 orders stop counting as late.',
      ],
      found: 'The late rate went from 8.11% to 6.77% of deliveries.',
      how: [
        'The first version marked 7,827 late orders in 96,476 deliveries, or 8.11%.',
        'A test looked for orders marked late with zero or fewer days of delay. It should come back empty and came back with six rows.',
        'All six had arrived 216 to 349 seconds after midnight. Rounded, the delay became 0.00 days.',
        'I measured the whole column: 99,441 promises, a single time of day, 00:00:00. Deliveries have real times.',
        'I switched to subtracting dates. That gives 6,535 late orders: 6,535 ÷ 96,476 = 6.77%. The difference, 1,292, are orders delivered on the right day.',
      ],
      notes: [
        { title: 'Why I did not just fix the test', text: 'It failed because I was rounding the days of delay. Removing the rounding would make it pass, but the rule would still be wrong for 1,292 orders.' },
        { title: 'What changed afterwards', text: 'Every e-commerce project on this site uses the day rule. The decision is on record with the numbers before and after.' },
        { title: 'What this rule cannot see', text: 'An order arriving at 11 pm on the promised day counts as on time, even if the customer waited all day. The data cannot tell.' },
        { title: 'Who is left out', text: 'Orders that were cancelled, still open or have no delivery date. They can be neither on time nor late.' },
      ],
      code: 'lateTest',
    },
    {
      question: 'Do customers care about the delay?',
      text: [
        'Among those who reviewed, 9% of on-time customers gave a 1 or 2. With up to a week of delay, it is already 49%. After that, close to 80%.',
        'The biggest jump is in the first week. After eight days, dissatisfaction has reached its ceiling, and further delay barely changes the score.',
      ],
      found: 'Delays and low scores go together, and the biggest jump already shows in the first week.',
      how: [
        'I split deliveries into four bands: on time, up to 7 days, 8 to 14 and over 14.',
        'In each band, I counted only orders with a review. On time, that is 89,448 of 89,941.',
        'I divided scores of 1 and 2 by all reviews in the band: 9.3%, 49.4%, 80.1% and 78.4%.',
        'I checked with the average score, which tells the same story: 4.29, 2.72, 1.67 and 1.72.',
      ],
      notes: [
        { title: 'Does this prove the delay causes the score?', text: 'No. A troubled order may be late and also arrive wrong. What the data show is that the two appear together, very strongly.' },
        { title: 'Why scores of 1 or 2 and not the average', text: 'The average hides the shape. Saying that half the customers were unhappy is more direct than saying the score fell to 2.7.' },
        { title: 'Those who did not review', text: 'They are out of this count. They are few: under 4% in each band.' },
        { title: 'The last band drops a little', text: 'From 80% to 78%. With 1,335 reviews, the difference is too small to mean an improvement.' },
      ],
      code: 'latestReview',
    },
    {
      question: 'Where are the delays?',
      text: [
        'I fixed the origin in São Paulo, where most sales leave from, and compared destinations. Paraná is late 4% of the time. Alagoas, 24%.',
        'Farther destinations tend to be late more often, but not always. Rio is next door and is late 14% of the time, almost three times the rate of Minas Gerais.',
      ],
      found: 'Rio is the odd one: high volume, next to São Paulo, and 14% late.',
      how: [
        'For each order, I found the state of the seller and of the customer. Orders with sellers in more than one state were left out.',
        'I grouped by pair of states, always keeping the number of deliveries next to the rate.',
        'To simulate a longer promise, I counted how many orders would still be late if it had 3 or 7 more days.',
        'In Rio, half of the deliveries arrive within 12.8 days, close to 10.8 in Minas. But 1 in 10 takes over 31 days, against 20.8 in Minas.',
      ],
      notes: [
        { title: 'What that last figure reveals', text: 'The usual delivery to Rio is not slow. The problem is a share of parcels that take very long. That clue led to the [São Paulo–Rio delays](route-or-period) project.' },
        { title: 'Why I show the number of deliveries', text: 'A state with 12 deliveries and 3 late ones would show 25% and lead by chance. I only colour states with at least 250 deliveries.' },
        { title: 'What the simulation does not say', text: 'The parcel arrives on the same day; only the promise changes. It does not measure how many customers would give up on a longer one.' },
        { title: 'The seller or the road?', text: 'The time to dispatch is similar for every destination, 3 to 4 days. What changes is time on the road: 4.8 days within São Paulo and 12.9 to Rio.' },
      ],
      code: 'promise',
    },
  ],
  conclusion: 'Delay hurts from the first week and is concentrated in a few destinations. The São Paulo–Rio lane is where I would look first.',
  would: [
    'I would start with Rio: 8,129 deliveries, more than São Paulo sends to the whole Northeast. The [São Paulo–Rio delays](route-or-period) project continues from here.',
    'I would not propose a loyalty programme with these data. Almost 97% of customers bought only once, and there is no cost to tell whether it pays off.',
  ],
  change: 'Knowing which carrier took each parcel. If the long delays belonged to one company, the problem would no longer be the destination.',
  limits: [
    'Low scores and delays go together, but that does not prove the delay caused the score.',
    'There is no carrier, cost, margin or refund.',
    'The data end in October 2018. Someone who would buy again later appears as a one-time customer.',
  ],
  path: [
    { table: 'order_items, order_payments, order_reviews', size: '315,760 rows', why: 'Added up by order before joining. The other way round would multiply rows without raising an error.' },
    { table: 'fct_orders', size: '99,441 rows', why: 'One order per row, with delay, score and amount. A test enforces the unique key on every run.' },
    { table: 'mart_late_delivery_by_lane', size: '408 rows', why: 'One pair of states per row, with the number of deliveries next to the rate.' },
  ],
}

export const story: StoryModule['story'] = { pt, en }
export { figures }
export const dataFile = 'web/src/data/p01.json'
export const links: StoryModule['links'] = [
  { label: { pt: 'Modelo SQL', en: 'SQL model' }, path: LANE_MODEL },
  { label: { pt: 'Decisão', en: 'Decision' }, path: 'docs/decisions/0003-lateness-in-whole-days.md' },
]
