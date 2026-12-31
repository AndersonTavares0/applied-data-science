import { useState } from 'react'
import { p05 } from '../../data/p05'
import { Choice, Dot, HLine, Legend, Line, Lines, Plot, Reading, Split, Text, Tip, below, tone, useFig } from '../figures/kit'
import type { Both, FigDef, Story, StoryModule } from '../types'

const SCORE = 'projects/05-focus-vs-naive/src/focus_score/score.py'
const MART = 'projects/01-retail-analytics/dbt_project/models/marts/fct_ipca_forecast_vs_actual.sql'
const LOOKAHEAD = 'projects/01-retail-analytics/dbt_project/tests/assert_no_benchmark_lookahead.sql'

const origins = p05.origins
const originName: Record<string, Both> = {
  jan: { pt: 'Janeiro', en: 'January' },
  apr: { pt: 'Abril', en: 'April' },
  jul: { pt: 'Julho', en: 'July' },
  oct: { pt: 'Outubro', en: 'October' },
}
const months: Record<'pt' | 'en', string[]> = {
  pt: 'jan fev mar abr mai jun jul ago set out nov dez'.split(' '),
  en: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),
}

function Known() {
  const { p, lang } = useFig()
  const rows = [
    [p('15 de janeiro', 'January 15'), 0],
    [p('15 de abril', 'April 15'), 3],
    [p('15 de julho', 'July 15'), 6],
    [p('15 de outubro', 'October 15'), 9],
  ] as const
  return (
    <>
      <Legend items={[[p('Mês já divulgado', 'Month already published'), 'mark'], [p('Ainda não se sabe', 'Not known yet'), 'line']]} />
      <div className="p5-known" role="img" aria-label={p('Meses de inflação já divulgados em cada data: nenhum em 15 de janeiro, três em abril, seis em julho e nove em outubro.', 'Months of inflation already published on each date: none on January 15, three in April, six in July and nine in October.')}>
        <span />
        {months[lang].map((month) => <span key={month} className="p5-month">{month}</span>)}
        {rows.map(([name, known]) => (
          <div key={name} className="contents">
            <span>{name}</span>
            {months[lang].map((month, i) => <i key={month} className={i < known ? 'p5-yes' : undefined} style={{ animationDelay: `${i * 90}ms` }} />)}
          </div>
        ))}
      </div>
    </>
  )
}

const years = [...new Set(p05.errors.map((row) => row.target_year))].sort()
const errorOf = (year: number, origin: string) => p05.errors.find((row) => row.target_year === year && row.origin === origin)!.error
const SHOCKS = [2002, 2015, 2021]
const lead: Both[] = [
  { pt: 'Em janeiro, o ano inteiro ainda está pela frente.', en: 'In January, the whole year is still ahead.' },
  { pt: 'Em abril, já se conhece o começo do ano.', en: 'In April, the start of the year is known.' },
  { pt: 'Em julho, metade do ano já passou.', en: 'In July, half of the year has passed.' },
  { pt: 'Em outubro, faltam três meses.', en: 'In October, three months are left.' },
]

function Errors() {
  const { p, n, s, lang } = useFig()
  const [choice, setChoice] = useState(0)
  const origin = origins[choice]
  const w = 100 / years.length
  const Y = (v: number) => ((4 - v) / 12.5) * 100
  const size = (year: number) => Math.abs(errorOf(year, origin.origin))
  const largest = [...years].sort((a, b) => size(b) - size(a)).slice(0, 3).sort()
  return (
    <Split
      side={
        <>
          <Choice label={p('Mês em que a previsão foi feita', 'Month the forecast was made')} options={origins.map((o) => originName[o.origin][lang])} value={choice} onChange={setChoice} />
          <Reading>
            {lead[choice][lang]} {p('O erro típico é de', 'The typical error is')} {n(origin.focus_rmse, 1)} {p(origin.focus_rmse >= 2 ? 'pontos' : 'ponto', 'points')}
            {choice ? p(`, contra ${n(origins[0].focus_rmse, 1)} em janeiro.`, `, against ${n(origins[0].focus_rmse, 1)} in January.`) : '.'}
          </Reading>
        </>
      }
    >
      <Plot h={300} pad={[4, 8, 30, 36]} interactive label={p(`Erro da previsão de inflação por ano, feita em ${originName[origin.origin].pt.toLowerCase()}. Os maiores são em ${largest.join(', ')}.`, `Inflation forecast error by year, made in ${originName[origin.origin].en}. The largest are in ${largest.join(', ')}.`)}>
        {[3, 0, -3, -6].map((v) => (
          <div key={v}>
            <HLine y={Y(v)} strong={v === 0} />
            <Text x="-10px" y={Y(v)} at="r" soft>{v > 0 ? `+${v}` : n(v)}</Text>
          </div>
        ))}
        {years.map((year, i) => {
          const v = errorOf(year, origin.origin)
          const x = (i + 0.5) * w
          return (
            <div key={year}>
              <i className="p5-stem s-growy" style={{ left: `${x}%`, top: `${Y(Math.max(v, 0))}%`, height: `${(Math.abs(v) / 12.5) * 100}%`, transformOrigin: v > 0 ? 'bottom' : 'top', animationDelay: `${i * 25}ms` }} />
              <i className="p5-head" style={{ left: `${x}%`, top: `${Y(v)}%`, background: tone(SHOCKS.includes(year) ? 'sel' : 'mark'), animationDelay: `${i * 25 + 350}ms` }} />
              {[2005, 2010, 2025, ...SHOCKS].includes(year) ? (
                <Text x={x} y={below()} v="t" strong={SHOCKS.includes(year)} soft={!SHOCKS.includes(year)} extra={!SHOCKS.includes(year)}>{year}</Text>
              ) : null}
            </div>
          )
        })}
        {years.map((year, i) => {
          const v = errorOf(year, origin.origin)
          const err = v === 0 ? n(0, 2) : s(v, 2)
          const dir = v > 0 ? p('previu demais', 'forecast too high') : v < 0 ? p('previu de menos', 'forecast too low') : p('exato', 'exact')
          return (
            <Tip
              key={year}
              x={i * w}
              w={w}
              side={i < 4 ? 'l' : i >= years.length - 4 ? 'r' : 'c'}
              lines={[
                `${year} · ${originName[origin.origin][lang]}`,
                p(`Focus: ${err} p.p. (${dir})`, `Focus: ${err} pp (${dir})`),
                p(
                  `RMSE típico: Focus ${n(origin.focus_rmse, 2)} vs 12m ${n(origin.bench_last12m_rmse, 2)}`,
                  `Typical RMSE: Focus ${n(origin.focus_rmse, 2)} vs 12m ${n(origin.bench_last12m_rmse, 2)}`,
                ),
              ]}
            />
          )
        })}
        <Text x={100} y={2} at="r" soft>{p('previu demais', 'forecast too high')}</Text>
        <Text x={50} y={95} soft>{p('previu de menos', 'forecast too low')}</Text>
      </Plot>
    </Split>
  )
}

function Typical() {
  const { p, n, lang } = useFig()
  const X = (i: number) => (i / 3) * 100
  const Y = (v: number) => 100 - (v / 3) * 100
  const series = [
    { key: 'bench_prev_year_rmse', c: 'ctx', w: 2, d: 9, name: [p('repetir o ano', 'repeat last'), p('passado', 'year')] },
    { key: 'bench_last12m_rmse', c: 'mark', w: 2.5, d: 9, name: [p('repetir 12', 'repeat 12'), p('meses', 'months')] },
    { key: 'focus_rmse', c: 'sel', w: 3.5, d: 11, name: ['Focus'] },
  ] as const
  return (
    <Plot h={200} pad={[6, 116, 30, 30]} label={p('Erro típico em pontos de inflação. O do Focus cai de 2,4 em janeiro para 1,2 em outubro. Repetir os últimos 12 meses erra 2,6 e 1,7. Repetir o ano passado erra 2,6 sempre.', 'Typical error in points of inflation. Focus falls from 2.4 in January to 1.2 in October. Repeating the last 12 months misses by 2.6 and 1.7. Repeating last year misses by 2.6 every time.')}>
      {[0, 1, 2, 3].map((v) => (
        <div key={v}>
          <HLine y={Y(v)} strong={v === 0} />
          <Text x="-10px" y={Y(v)} at="r" soft>{v}</Text>
        </div>
      ))}
      <Lines>
        {series.map((s) => <Line key={s.key} pts={origins.map((o, i) => [X(i), Y(o[s.key])])} c={s.c} w={s.w} />)}
      </Lines>
      {series.map((s) => (
        <div key={s.key}>
          {origins.map((o, i) => <Dot key={o.origin} x={X(i)} y={Y(o[s.key])} c={s.c} d={s.d} />)}
          <Text x={below(14)} y={Y(origins[3][s.key])} at="l" strong={s.c === 'sel'} size={s.c === 'sel' ? 14 : 13} style={{ lineHeight: 1.25 }}>
            {s.name.length > 1 ? <>{s.name[0]}<br />{s.name[1]}</> : s.name[0]}: {n(origins[3][s.key], 1)}
          </Text>
        </div>
      ))}
      {origins.map((o, i) => <Text key={o.origin} x={X(i)} y={below(9)} at={i ? 'c' : 'l'} v="t" soft extra={i === 1 || i === 2}>{originName[o.origin][lang]}</Text>)}
    </Plot>
  )
}

function PValues() {
  const { p, n, lang } = useFig()
  const cell = (value: number) => (
    <td>
      <span className="p5-p">
        <b className={value < 0.1 ? 'p5-close' : undefined}>{n(value, 2)}</b>
        <span className="p5-track"><i className="s-growx" style={{ width: `${value * 100}%` }} /></span>
      </span>
    </td>
  )
  return (
    <table className="p5-table">
      <thead>
        <tr>
          <th scope="col">{p('Previsão de', 'Forecast from')}</th>
          <th scope="col">{p('contra repetir 12 meses', 'against repeating 12 months')}</th>
          <th scope="col">{p('contra repetir o ano passado', 'against repeating last year')}</th>
        </tr>
      </thead>
      <tbody>
        {origins.map((o) => (
          <tr key={o.origin}>
            <th scope="row">{originName[o.origin][lang]}</th>
            {cell(o.holm_p_last12m)}
            {cell(o.holm_p_prev_year)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const figures: FigDef[] = [
  {
    title: { pt: 'O que já se sabia em cada data', en: 'What was already known on each date' },
    sub: { pt: 'Meses de inflação divulgados pelo IBGE', en: 'Months of inflation published by IBGE, the statistics office' },
    Body: Known,
    code: LOOKAHEAD,
  },
  {
    title: { pt: 'Erro da previsão em cada ano', en: 'Forecast error in each year' },
    sub: { pt: 'Previsto menos o que aconteceu, em pontos de inflação. Toque, passe o mouse ou use Tab para inspecionar cada ano', en: 'Forecast minus what happened, in points of inflation. Tap, hover or press Tab to inspect each year' },
    Body: Errors,
    wide: true,
    split: true,
    code: SCORE,
    table: ({ n, p, s, lang }) => ({
      head: [p('Ano', 'Year'), ...origins.map((o) => originName[o.origin][lang])],
      rows: years.map((year) => [String(year), ...origins.map((o) => (errorOf(year, o.origin) === 0 ? n(0, 2) : s(errorOf(year, o.origin), 2)))]),
    }),
  },
  {
    title: { pt: 'Erro típico ao longo do ano', en: 'Typical error through the year' },
    sub: { pt: 'Em pontos de inflação, em 24 anos', en: 'In points of inflation, over 24 years' },
    Body: Typical,
    code: SCORE,
    table: ({ p, n, lang }) => ({
      head: [p('Previsão de', 'Forecast from'), 'Focus', p('Repetir 12 meses', 'Repeat 12 months'), p('Repetir o ano passado', 'Repeat last year'), p('Focus contra 12 meses', 'Focus against 12 months')],
      rows: origins.map((o) => [originName[o.origin][lang], n(o.focus_rmse, 2), n(o.bench_last12m_rmse, 2), n(o.bench_prev_year_rmse, 2), `${n((o.rel_rmse_last12m - 1) * 100)}%`]),
    }),
  },
  {
    title: { pt: 'O teste confirma a vantagem?', en: 'Does the test confirm the advantage?' },
    sub: { pt: 'Valor-p de cada comparação, corrigido para oito testes. O traço vermelho é o limite: 0,05', en: 'P-value of each comparison, corrected for eight tests. The red mark is the limit: 0.05' },
    Body: PValues,
    code: SCORE,
  },
]

const pt: Story = {
  question: 'A previsão de inflação do mercado acerta mais que um palpite?',
  answer: 'Errou menos nas quatro épocas do ano que comparei. Mas, com só 24 anos, o teste não confirma que essa vantagem seja mais que sorte.',
  data: 'Focus, IPCA e calendário do IBGE',
  tools: 'Python, dbt, teste de Diebold-Mariano',
  context: [
    'Toda semana o Banco Central pergunta a analistas de mercado quanto vai ser a inflação do ano e publica a pesquisa Focus. Ela aparece no jornal, entra em contrato e orienta decisão de juros. Quase nunca se pergunta se ela acerta mais do que um palpite simples.',
    'O palpite simples é dizer que a inflação vai repetir a que já aconteceu. Não custa nada e não precisa de analista. Se a pesquisa não ganha disso, ela informa pouco.',
  ],
  steps: [
    {
      question: 'Qual é um palpite justo?',
      text: [
        'Na pesquisa Focus, analistas dizem quanto vai ser a inflação do ano. O palpite mais simples é dizer que ela vai repetir a dos últimos 12 meses, ou a do ano passado.',
        'Para ser justo, os dois lados precisam saber a mesma coisa. Em 15 de abril, por exemplo, só três meses do ano foram divulgados.',
      ],
      found: 'Os dois lados usam só o que já era público no dia da previsão.',
      how: [
        'Peguei a mediana da pesquisa em quatro datas: a primeira a partir do dia 15 de janeiro, abril, julho e outubro.',
        'Para cada data, busquei a última inflação de 12 meses que o IBGE já tinha divulgado naquele dia.',
        'Guardei também a inflação do ano anterior. São os dois palpites.',
        'Um teste refaz a data de divulgação por outro caminho e reprova qualquer palpite que use dado do futuro.',
      ],
      notes: [
        { title: 'Por que isso exige cuidado', text: 'O IBGE divulga em um dia diferente a cada mês. Usar por engano um número que ainda não era público daria ao palpite uma vantagem que ninguém teria.' },
        { title: 'Antes de 2017', text: 'Não há calendário oficial disponível. Assumo que a divulgação saiu no dia 10 do mês seguinte, e conferi que essa suposição não muda o resultado.' },
        { title: 'O que é a mediana', text: 'É o valor do meio das respostas: metade dos analistas previu mais, metade previu menos.' },
        { title: 'O que fixei antes', text: 'Os anos, as quatro datas, os dois palpites e o teste foram registrados antes da análise final. Eu já tinha visto uma conta exploratória, e o início em 2002 veio dela.' },
      ],
      code: 'lookahead',
    },
    {
      question: 'Quanto o mercado erra?',
      text: [
        'Cada ponto é um ano. Perto da linha do zero, a previsão acertou. Avance os meses e veja os pontos se aproximarem, porque parte do ano já é conhecida.',
        'Três anos escapam: 2002, 2015 e 2021. A inflação disparou e a previsão de janeiro ficou de 4 a 8 pontos abaixo. O mercado acompanha bem um ano normal e não antecipa um choque.',
      ],
      found: 'O erro típico cai pela metade de janeiro a outubro, mas os choques não são previstos em janeiro.',
      how: [
        'Para cada ano e cada data, subtraí a inflação que aconteceu da que foi prevista. Em 2021, a previsão de janeiro ficou 6,63 pontos abaixo.',
        'Elevei cada erro ao quadrado, tirei a média dos 24 anos e depois a raiz. É o erro típico.',
        'Em janeiro ele é 2,45; em abril, 2,19; em julho, 1,84; em outubro, 1,23.',
        'Medi o peso dos três choques: em janeiro, eles respondem por 85% da soma dos erros ao quadrado.',
      ],
      notes: [
        { title: 'Por que elevar ao quadrado', text: 'Isso pesa mais os erros grandes, o que faz sentido aqui: errar por 6 pontos em um ano é bem pior que errar por 1 em seis anos.' },
        { title: 'E sem os três choques', text: 'O erro típico de janeiro cairia de 2,4 para 1,0. Quase tudo o que o mercado erra se concentra em poucos anos.' },
        { title: 'Por que uma previsão por data', text: 'A pesquisa sai toda semana. Usar todas daria milhares de linhas quase repetidas e uma certeza falsa.' },
        { title: 'Quando ele erra para cima', text: 'Acontece também: em 2003 e 2017, a inflação ficou quase 2 pontos abaixo do previsto em janeiro.' },
      ],
      code: 'rmse',
    },
    {
      question: 'E o palpite, erra quanto?',
      text: [
        'O Focus errou menos nas quatro datas. Em janeiro quase empata com o palpite. Em outubro, erra 1,2 ponto, contra 1,7 de quem repete os últimos 12 meses.',
        'Repetir o ano passado erra sempre 2,6, porque esse número não se atualiza.',
      ],
      found: 'O Focus errou menos em todas as datas, e a distância cresce até outubro.',
      how: [
        'Calculei o erro típico dos dois palpites do mesmo jeito, nos mesmos 24 anos e nas mesmas datas.',
        'Dividi o erro do Focus pelo erro de cada palpite. Abaixo de 1, o Focus ganha.',
        'Contra repetir os últimos 12 meses: 0,96 em janeiro, 0,84 em abril, 0,74 em julho e 0,70 em outubro.',
        'Contra repetir o ano passado, a distância é maior: chega a 0,48 em outubro.',
      ],
      notes: [
        { title: 'Por que quase empatam em janeiro', text: 'Em 15 de janeiro, os últimos 12 meses são o ano passado. Os dois palpites viram o mesmo, e nada do ano novo foi divulgado.' },
        { title: 'Por que o palpite de 12 meses melhora', text: 'Em outubro, ele já inclui nove meses do ano que se quer prever. Boa parte da resposta está dentro dele.' },
        { title: 'O adversário mais difícil', text: 'Ganhar do ano passado é fácil no segundo semestre. A comparação que importa é com os últimos 12 meses.' },
      ],
    },
    {
      question: 'Pode ter sido sorte?',
      text: [
        'Com 24 anos, dois ou três fora da curva mudam tudo. O teste responde: se os dois errassem igual, com que frequência uma diferença assim apareceria? Quanto menor o valor, mais forte a evidência.',
        'Eu tinha fixado 0,05 como limite. O melhor caso, em outubro contra repetir o ano passado, ficou em 0,08. Os outros passaram longe. Os valores já descontam o fato de eu ter feito oito comparações.',
      ],
      found: 'Nenhuma comparação passa na regra que eu mesmo escrevi.',
      how: [
        'Para cada ano, calculei quem errou mais: o erro do Focus ao quadrado menos o do palpite ao quadrado.',
        'Se os dois fossem iguais, a média dessas diferenças ficaria perto de zero. O teste de Diebold-Mariano mede o quanto ela se afasta, levando em conta o tamanho da amostra.',
        'Fiz isso para quatro datas e dois palpites: oito valores.',
        'Corrigi pelo método de Holm: o menor valor é multiplicado por 8, o segundo por 7, e assim por diante, até o limite de 1.',
        'O menor, já corrigido, foi 0,083. Acima de 0,05, então não confirmo.',
      ],
      notes: [
        { title: 'Por que corrigir para oito', text: 'Quem faz muitos testes acaba achando algum que passa por sorte. A correção exige mais evidência de cada um para compensar.' },
        { title: 'São sete testes diferentes', text: 'Em janeiro os dois palpites são o mesmo, então duas das oito comparações são iguais. Mantive a correção para oito, porque foi o que registrei antes.' },
        { title: 'O resultado que passou por pouco', text: 'Sem 2015 e 2021, uma das comparações chega a 0,049 e passaria. Era uma verificação extra, uma entre 40 contas, então registro mas não troco a conclusão.' },
        { title: 'Não confirmar não é negar', text: 'São poucos anos. Uma vantagem real desse tamanho poderia existir e o teste não enxergar.' },
      ],
      code: 'holm',
    },
  ],
  conclusion: 'O mercado errou menos que o palpite em todas as datas, mas 24 anos não bastam para descartar o acaso. O resultado fica como inconclusivo.',
  would: [
    'Continuaria usando o Focus, principalmente no segundo semestre. Só não diria que a vantagem está provada.',
    'Não planejaria um ano difícil só com ele, e refaria a conta a cada ano fechado.',
  ],
  change: 'Mais dez anos de dados com a mesma distância entre o Focus e o palpite. Ou um choque que a pesquisa tivesse previsto antes de acontecer.',
  limits: [
    'Vinte e quatro anos são poucos. Uma vantagem real desse tamanho poderia passar despercebida.',
    'Sem 2015 e 2021, uma das oito comparações passa por pouco (0,049). Está registrada como verificação extra, porque é uma entre 40 contas.',
    'As previsões influenciam a política de juros, que influencia a inflação. Errar menos não significa que as decisões tomadas com elas foram certas.',
  ],
  path: [
    { table: 'Focus, IPCA e calendário do IBGE', size: '3 fontes', why: 'Previsões e inflação vêm do Banco Central; as datas de divulgação, do IBGE.' },
    { table: 'fct_ipca_forecast_vs_actual', size: '4 datas por ano', why: 'A previsão em janeiro, abril, julho e outubro, ao lado do que cada palpite diria naquele mesmo dia.' },
    { table: 'score.py', size: '24 anos', why: 'Uma observação por ano. Usar todas as pesquisas semanais daria uma certeza falsa.' },
  ],
}

const en: Story = {
  question: 'Do market inflation forecasts beat a simple guess?',
  answer: 'They missed by less at all four times of the year I compared. But with only 24 years, the test does not confirm that the advantage is more than luck.',
  data: 'Focus survey, IPCA and the IBGE calendar',
  tools: 'Python, dbt, Diebold-Mariano test',
  context: [
    'Every week, Brazil’s central bank asks market analysts what inflation will be this year and publishes the Focus survey. It makes the news, enters contracts and guides interest rates. Hardly anyone asks whether it does better than a simple guess.',
    'The simple guess is to say inflation will repeat what already happened. It costs nothing and needs no analyst. If the survey does not beat that, it says little.',
  ],
  steps: [
    {
      question: 'What is a fair guess?',
      text: [
        'In the Focus survey, analysts say what inflation will be this year. The simplest guess is that it will repeat the last 12 months, or last year.',
        'To be fair, both sides must know the same things. On April 15, for example, only three months of the year have been published.',
      ],
      found: 'Both sides use only what was public on the day of the forecast.',
      how: [
        'I took the survey median on four dates: the first one from the 15th of January, April, July and October.',
        'For each date, I looked up the latest 12-month inflation that IBGE had already published on that day.',
        'I also kept the inflation of the previous year. Those are the two guesses.',
        'A test rebuilds the publication date by another route and fails any guess that uses data from the future.',
      ],
      notes: [
        { title: 'Why this needs care', text: 'IBGE publishes on a different day each month. Using a number that was not public yet would give the guess an advantage nobody would have had.' },
        { title: 'Before 2017', text: 'No official calendar is available. I assume publication on the 10th of the following month, and checked that this assumption does not change the result.' },
        { title: 'What the median is', text: 'The middle answer: half of the analysts forecast more, half forecast less.' },
        { title: 'What I fixed beforehand', text: 'The years, the four dates, the two guesses and the test were on record before the final analysis. I had already seen an exploratory calculation, and the 2002 start came from it.' },
      ],
      code: 'lookahead',
    },
    {
      question: 'How far off is the market?',
      text: [
        'Each point is a year. Close to the zero line, the forecast was right. Move through the months and watch the points get closer, because part of the year is already known.',
        'Three years stand out: 2002, 2015 and 2021. Inflation surged and the January forecast was 4 to 8 points too low. The market follows a normal year well and does not see a shock coming.',
      ],
      found: 'The typical error halves from January to October, but shocks are not foreseen in January.',
      how: [
        'For each year and date, I subtracted actual inflation from the forecast. In 2021, the January forecast was 6.63 points too low.',
        'I squared each error, averaged the 24 years and took the square root. That is the typical error.',
        'In January it is 2.45; in April, 2.19; in July, 1.84; in October, 1.23.',
        'I measured the weight of the three shocks: in January, they make up 85% of the sum of squared errors.',
      ],
      notes: [
        { title: 'Why square the errors', text: 'It gives large misses more weight, which makes sense here: missing by 6 points in one year is much worse than missing by 1 in six years.' },
        { title: 'Without the three shocks', text: 'The typical January error would drop from 2.4 to 1.0. Almost everything the market misses is concentrated in a few years.' },
        { title: 'Why one forecast per date', text: 'The survey comes out every week. Using all of them would give thousands of nearly repeated rows and false confidence.' },
        { title: 'When it misses upwards', text: 'It happens too: in 2003 and 2017, inflation was almost 2 points below the January forecast.' },
      ],
      code: 'rmse',
    },
    {
      question: 'And how far off is the guess?',
      text: [
        'Focus missed by less on all four dates. In January it almost ties with the guess. In October it misses by 1.2 points, against 1.7 for repeating the last 12 months.',
        'Repeating last year always misses by 2.6, because that number is never updated.',
      ],
      found: 'Focus missed by less on every date, and the gap grows until October.',
      how: [
        'I computed the typical error of both guesses the same way, for the same 24 years and dates.',
        'I divided the Focus error by the error of each guess. Below 1, Focus wins.',
        'Against repeating the last 12 months: 0.96 in January, 0.84 in April, 0.74 in July and 0.70 in October.',
        'Against repeating last year the gap is larger: it reaches 0.48 in October.',
      ],
      notes: [
        { title: 'Why they almost tie in January', text: 'On January 15, the last 12 months are last year. Both guesses become the same, and nothing about the new year has been published.' },
        { title: 'Why the 12-month guess improves', text: 'By October it already includes nine months of the year being forecast. A good part of the answer is inside it.' },
        { title: 'The harder opponent', text: 'Beating last year is easy in the second half. The comparison that matters is with the last 12 months.' },
      ],
    },
    {
      question: 'Could it have been luck?',
      text: [
        'With 24 years, two or three unusual ones change everything. The test asks: if both missed equally, how often would a difference like this appear? The smaller the value, the stronger the evidence.',
        'I had set 0.05 as the limit. The best case, October against repeating last year, came to 0.08. The others were far off. The values already account for my having made eight comparisons.',
      ],
      found: 'No comparison passes the rule I wrote myself.',
      how: [
        'For each year, I computed who missed by more: the squared Focus error minus the squared error of the guess.',
        'If both were equal, the average of those differences would be near zero. The Diebold-Mariano test measures how far it is, given the sample size.',
        'I did this for four dates and two guesses: eight values.',
        'I corrected them with Holm’s method: the smallest value is multiplied by 8, the second by 7, and so on, up to a limit of 1.',
        'The smallest, after correction, was 0.083. It is above 0.05, so I do not confirm it.',
      ],
      notes: [
        { title: 'Why correct for eight', text: 'Run enough tests and one will pass by luck. The correction asks for more evidence from each to make up for it.' },
        { title: 'They are seven different tests', text: 'In January both guesses are the same, so two of the eight comparisons are equal. I kept the correction for eight, because that is what I had on record.' },
        { title: 'The result that barely passed', text: 'Without 2015 and 2021, one comparison reaches 0.049 and would pass. It was an extra check, one of 40 calculations, so I record it but keep the conclusion.' },
        { title: 'Not confirming is not denying', text: 'There are few years. A real advantage of this size could exist without the test seeing it.' },
      ],
      code: 'holm',
    },
  ],
  conclusion: 'The market missed by less than the guess on every date, but 24 years are not enough to rule out chance. The result stays inconclusive.',
  would: [
    'I would keep using Focus, mostly in the second half of the year. I just would not say its advantage is proven.',
    'I would not plan a difficult year on it alone, and I would redo the count as each year closes.',
  ],
  change: 'Ten more years of data with the same gap between Focus and the guess. Or a shock that the survey had forecast before it happened.',
  limits: [
    'Twenty-four years are few. A real advantage of this size could go unnoticed.',
    'Without 2015 and 2021, one of the eight comparisons barely passes (0.049). It is recorded as an extra check, because it is one of 40 calculations.',
    'Forecasts influence interest rate policy, which influences inflation. Missing by less does not mean the decisions based on them were right.',
  ],
  path: [
    { table: 'Focus, IPCA and IBGE calendar', size: '3 sources', why: 'Forecasts and inflation come from the central bank; publication dates from IBGE.' },
    { table: 'fct_ipca_forecast_vs_actual', size: '4 dates a year', why: 'The forecast in January, April, July and October, next to what each guess would say on that same day.' },
    { table: 'score.py', size: '24 years', why: 'One observation per year. Using every weekly survey would give false confidence.' },
  ],
}

export const story: StoryModule['story'] = { pt, en }
export { figures }
export const dataFile = 'web/src/data/p05.json'
export const links: StoryModule['links'] = [
  { label: { pt: 'Análise', en: 'Analysis' }, path: SCORE },
  { label: { pt: 'Modelo SQL', en: 'SQL model' }, path: MART },
  { label: { pt: 'Decisão', en: 'Decision' }, path: 'docs/decisions/0010-focus-scorecard-design.md' },
]
