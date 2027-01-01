import { useState } from 'react'
import { p06 } from '../../data/p06'
import { Bars, Plot, Reading, RowName, Split, Text, Tip, VLine, below, tone, useFig, type Tone } from '../figures/kit'
import type { Both, FigDef, Story, StoryModule } from '../types'

const ESTIMATE = 'projects/06-cvm-leverage/src/cvm_leverage/estimate.py'

function TwoCompanies() {
  const { p } = useFig()
  const company = (name: string, profit: number, cost: number, ratio: string, text: string) => (
    <div key={name}>
      <p className="s-sub">{name}</p>
      <Bars
        compact
        max={300}
        label={p(`${name}: lucro de ${profit} milhões e despesas financeiras de ${cost} milhões, cobertura de ${ratio}.`, `${name}: profit of ${profit} million and financial expenses of ${cost} million, coverage of ${ratio}.`)}
        rows={[
          { name: p('Lucro da operação', 'Operating profit'), value: profit, text: `R$ ${profit} ${p('mi', 'M')}`, c: 'mark' },
          { name: p('Despesas financeiras', 'Financial expenses'), value: cost, text: `R$ ${cost} ${p('mi', 'M')}`, c: 'ctx' },
        ]}
      />
      <p className="p6-ratio"><strong>{ratio}</strong>{text}</p>
    </div>
  )
  return (
    <div className="p6-two">
      {company(p('Empresa com folga', 'Company with room'), 300, 100, p('3,0', '3.0'), p('o lucro paga os juros três vezes', 'profit pays the interest three times'))}
      {company(p('Empresa apertada', 'Company under pressure'), 80, 100, p('0,8', '0.8'), p('o lucro não paga os juros do ano', 'profit does not pay the year’s interest'))}
    </div>
  )
}

const { attrition } = p06
const groups: { n: number; name: Both; c: Tone }[] = [
  { n: attrition.by_group.high.leverage_defined_panel, name: { pt: 'mais endividadas', en: 'most indebted' }, c: 'sel' },
  { n: attrition.by_group.middle.leverage_defined_panel, name: { pt: 'no meio, não entram na conta', en: 'in the middle, not compared' }, c: 'ctx' },
  { n: attrition.by_group.low.leverage_defined_panel, name: { pt: 'menos endividadas', en: 'least indebted' }, c: 'mark' },
]

function Companies() {
  const { p, lang } = useFig()
  return (
    <div className="p6-who" role="img" aria-label={p(`${attrition.non_financial_with_filing} empresas: ${p06.panel_companies} entram na comparação e ${attrition.left_panel} ficam de fora.`, `${attrition.non_financial_with_filing} companies: ${p06.panel_companies} enter the comparison and ${attrition.left_panel} are left out.`)}>
      <div>
        <p className="s-sub">{p(`${p06.panel_companies} com dados nos dois anos`, `${p06.panel_companies} with data in both years`)}</p>
        <div className="p6-dots">
          {groups.flatMap((group) => Array.from({ length: group.n }, (_, i) => <i key={group.c + i} style={{ background: tone(group.c) }} />))}
        </div>
        <div className="s-legend">
          {groups.map((group) => (
            <span key={group.c}><i style={{ background: tone(group.c) }} /><span><b className="s-b">{group.n}</b> {group.name[lang]}</span></span>
          ))}
        </div>
      </div>
      <div>
        <p className="s-sub">{p(`${attrition.left_panel} ficam de fora`, `${attrition.left_panel} are left out`)}</p>
        <div className="p6-dots">{Array.from({ length: attrition.left_panel }, (_, i) => <i key={i} className="p6-out" />)}</div>
        <p className="s-foot">{p(`${attrition.missing_filing} sem balanço em 2020, em 2025 ou em ambos, e ${attrition.undefined_coverage} sem cobertura calculável.`, `${attrition.missing_filing} without a filing for 2020, 2025 or both, and ${attrition.undefined_coverage} whose coverage cannot be computed.`)}</p>
      </div>
    </div>
  )
}

const main = p06.scenarios[0]

function Change() {
  const { p, n, s } = useFig()
  const X = (v: number) => ((v + 0.7) / 0.8) * 100
  const rows = [
    { name: p('Mais endividadas', 'Most indebted'), v: main.median_high, n: main.n_high, c: 'sel' as const },
    { name: p('Menos endividadas', 'Least indebted'), v: main.median_low, n: main.n_low, c: 'mark' as const },
  ]
  return (
    <Plot h={170} pad={[0, 14, 28, 158]} rows interactive label={p('Mudança típica na cobertura de juros de 2020 a 2025: menos 0,09 nas mais endividadas e menos 0,53 nas menos endividadas.', 'Typical change in interest coverage from 2020 to 2025: minus 0.09 for the most indebted and minus 0.53 for the least indebted.')}>
      {rows.map((row, i) => (
        <div key={row.name}>
          <i className="absolute s-growx" style={{ transformOrigin: 'right', left: `${X(row.v)}%`, width: `${X(0) - X(row.v)}%`, top: `${25 + i * 50}%`, height: 24, marginTop: -12, borderRadius: '4px 0 0 4px', background: tone(row.c) }} />
          <Text x={X(row.v)} y={25 + i * 50} at="r" strong size={18} style={{ paddingRight: 10 }}>{s(row.v, 2)}</Text>
          <RowName y={25 + i * 50} w={140} note={p(`${n(row.n)} empresas`, `${n(row.n)} companies`)}>{row.name}</RowName>
        </div>
      ))}
      {rows.map((row, i) => (
        <div
          key={`tip-${row.name}`}
          className="s-hit-row"
          style={{ top: `${i * 50}%`, height: '50%' }}
        >
          <Tip
            x={0}
            w={100}
            side="c"
            lines={[
              `${row.name} · ${p(`${n(row.n)} empresas`, `${n(row.n)} companies`)}`,
              p(`Mudança mediana: ${s(row.v, 2)}`, `Median change: ${s(row.v, 2)}`),
              p(`Diferença entre grupos: ${s(main.difference, 2)}`, `Difference between groups: ${s(main.difference, 2)}`),
            ]}
          />
        </div>
      ))}
      <VLine x={X(0)} strong />
      <Text x={X(0)} y={below()} v="t" strong>{p('não mudou', 'no change')}</Text>
      <Text x={0} y={below()} at="l" v="t" soft>← {p('perdeu folga', 'lost room')}</Text>
    </Plot>
  )
}

const versions: { name: Both; text: Both }[] = [
  { name: { pt: 'Teste principal', en: 'Main test' }, text: { pt: 'O terço mais endividado contra o menos endividado, de 2020 a 2025.', en: 'The most indebted third against the least indebted, from 2020 to 2025.' } },
  { name: { pt: 'Só os extremos', en: 'Extremes only' }, text: { pt: 'O quarto mais endividado contra o quarto menos endividado. Se houvesse um efeito, ele deveria aparecer mais forte aqui.', en: 'The most indebted quarter against the least indebted. If there were an effect, it should be stronger here.' } },
  { name: { pt: 'Até 2023', en: 'Until 2023' }, text: { pt: 'Termina em 2023, para ver se o resultado depende dos últimos anos.', en: 'Ends in 2023, to see whether the result depends on the last years.' } },
  { name: { pt: 'Sem as controladas', en: 'Without subsidiaries' }, text: { pt: 'Usa o balanço só da empresa, sem as que ela controla. O grupo cresce para 363 empresas.', en: 'Uses the accounts of the company alone, without those it controls. The group grows to 363 companies.' } },
  { name: { pt: 'Começaram parecidas', en: 'Similar at the start' }, text: { pt: 'Compara empresas que tinham folga parecida em 2020.', en: 'Compares companies that had similar room in 2020.' } },
  { name: { pt: 'Controle: letra do nome', en: 'Control: first letter' }, text: { pt: 'Divide as empresas pela primeira letra do nome, o que não tem relação com dívida. Se aqui desse diferença, eu não confiaria nos outros.', en: 'Splits companies by the first letter of their name, which has nothing to do with debt. If this showed a difference, I would not trust the others.' } },
]

function Versions() {
  const { p, s, lang } = useFig()
  const [choice, setChoice] = useState(0)
  const X = (v: number) => ((v + 1.8) / 3.8) * 100
  const chosen = p06.scenarios[choice]
  return (
    <Split
      side={
        <Reading>
          {versions[choice].text[lang]}{' '}
          <strong>
            {p(`Margem de erro: de ${s(chosen.ci_low, 2)} a ${s(chosen.ci_high, 2)}. Inclui zero.`, `Margin of error: ${s(chosen.ci_low, 2)} to ${s(chosen.ci_high, 2)}. It includes zero.`)}
          </strong>
        </Reading>
      }
    >
      <div className="p6-rows" role="group" aria-label={p('Versão do teste', 'Version of the test')}>
        {p06.scenarios.map((row, i) => {
          const c = i === choice ? 'sel' : 'ctx'
          return (
            <button key={row.name} type="button" aria-pressed={i === choice} onClick={() => setChoice(i)}>
              <span>{versions[i].name[lang]}</span>
              <span className="p6-line" aria-hidden="true">
                <i className="p6-zero" style={{ left: `${X(0)}%` }} />
                <i className="p6-range s-growx" style={{ left: `${X(row.ci_low)}%`, width: `${X(row.ci_high) - X(row.ci_low)}%`, background: tone(c) }} />
                <i className="p6-point" style={{ left: `${X(row.difference)}%`, background: tone(c) }} />
              </span>
              <b>{s(row.difference, 2)}</b>
            </button>
          )
        })}
        <div className="p6-axis" aria-hidden="true">
          <span />
          <span className="p6-line">
            <em style={{ left: 0 }}>← {p('perderam mais', 'lost more')}</em>
            <em style={{ left: `${X(0)}%` }} className="s-b">{p('zero', 'zero')}</em>
            <em style={{ right: 0 }}>{p('perderam menos', 'lost less')} →</em>
          </span>
        </div>
      </div>
    </Split>
  )
}

const figures: FigDef[] = [
  {
    title: { pt: 'Duas empresas, duas situações', en: 'Two companies, two situations' },
    sub: { pt: 'Exemplo inventado para explicar a medida', en: 'Invented example to explain the measure' },
    Body: TwoCompanies,
  },
  {
    title: { pt: 'Cada quadrado é uma empresa', en: 'Each square is a company' },
    sub: { pt: '374 empresas não financeiras com balanço', en: '374 non-financial companies with filings' },
    Body: Companies,
    code: ESTIMATE,
    table: ({ p, n }) => {
      const g = attrition.by_group
      return {
        head: [p('Dívida em 2020', 'Debt in 2020'), p('Com balanço', 'With a filing'), p('Nos dois anos', 'In both years'), p('Com cobertura', 'With coverage')],
        rows: ([[p('Mais endividadas', 'Most indebted'), g.high], [p('No meio', 'Middle'), g.middle], [p('Menos endividadas', 'Least indebted'), g.low], [p('Sem dívida conhecida', 'Debt unknown'), g.no_baseline_leverage]] as const).map(([name, row]) => [name, n(row.non_financial_with_filing), n(row.both_years_present), n(row.coverage_defined_both_years)]),
      }
    },
  },
  {
    title: { pt: 'Quanto a cobertura mudou de 2020 a 2025', en: 'How much coverage changed from 2020 to 2025' },
    sub: { pt: 'Empresa do meio em cada grupo. Toque, passe o mouse ou use Tab para ver cada grupo', en: 'Middle company in each group. Tap, hover or press Tab to inspect each group' },
    Body: Change,
    code: ESTIMATE,
    table: ({ p, n, s }) => ({
      head: [p('Grupo', 'Group'), p('Empresas', 'Companies'), p('Mudança da empresa do meio', 'Change of the middle company')],
      rows: [[p('Mais endividadas', 'Most indebted'), n(main.n_high), s(main.median_high, 2)], [p('Menos endividadas', 'Least indebted'), n(main.n_low), s(main.median_low, 2)], [p('Diferença', 'Difference'), '', s(main.difference, 2)]],
    }),
  },
  {
    title: { pt: 'A diferença em seis versões do teste', en: 'The difference in six versions of the test' },
    sub: { pt: 'Quanto a cobertura mudou nas mais endividadas, menos quanto mudou nas menos endividadas. Escolha uma versão para ver o que ela testa', en: 'How much coverage changed for the most indebted, minus how much it changed for the least indebted. Pick a version to see what it tests' },
    Body: Versions,
    wide: true,
    split: true,
    code: ESTIMATE,
    table: ({ p, n, s, lang }) => ({
      head: [p('Versão', 'Version'), p('Empresas comparadas', 'Companies compared'), p('Diferença', 'Difference'), p('Margem de 95%', '95% margin'), p('Valor-p', 'P-value')],
      rows: p06.scenarios.map((row, i) => [versions[i].name[lang], `${row.n_high} + ${row.n_low}`, s(row.difference, 2), `${s(row.ci_low, 2)} ${p('a', 'to')} ${s(row.ci_high, 2)}`, n(row.p_value, 3)]),
    }),
  },
]

const pt: Story = {
  question: 'Empresa mais endividada sofreu mais com a alta dos juros?',
  answer:
    'Não encontrei evidência disso em 235 empresas da bolsa. A estimativa principal até aponta para o lado contrário, mas a margem de erro é grande e o sinal muda em duas das outras quatro versões da conta.',
  data: 'Demonstrações da CVM, 2020 e 2025',
  tools: 'Python, dbt, bootstrap, permutação',
  context: [
    'Entre 2020 e 2025 os juros no Brasil subiram muito. A intuição diz que as empresas mais endividadas sofreram mais, porque passaram a pagar mais caro pela dívida. É o tipo de frase que se repete sem conferir.',
    'As empresas listadas são obrigadas a entregar seus balanços à CVM, e eles são públicos. Dá para conferir. Escrevi a pergunta, os grupos e a regra de decisão antes de ver qualquer resultado.',
  ],
  steps: [
    {
      question: 'Como medir o aperto dos juros?',
      text: [
        'Dívida alta aperta mais quem não consegue pagar os juros. A medida que usei é a cobertura: quantas vezes o lucro da operação paga as despesas financeiras do ano.',
        'Uma cobertura de 3 é folga. Abaixo de 1, a operação não paga nem os juros. Esse número diz quanto espaço a empresa tem até a dívida virar problema.',
      ],
      found: 'A cobertura de juros mede a folga operacional da empresa antes da dívida virar problema.',
      how: [
        'Peguei no resultado de cada empresa o lucro antes das despesas financeiras e dos impostos.',
        'Dividi pelas despesas financeiras do mesmo ano. Lucro de 300 e despesa de 100 dão cobertura 3.',
        'Quando a despesa é zero, a conta não existe. Deixo sem valor em vez de inventar um número enorme.',
        'Para saber quem devia mais, dividi a dívida bruta de 2020 pelo total de bens.',
        'Ordenei as empresas e comparei o terço de cima com o terço de baixo.',
      ],
      notes: [
        { title: 'Por que não olhar só a dívida', text: 'Uma empresa grande pode dever muito e pagar com facilidade. A cobertura já compara o que ela ganha com o que ela paga.' },
        { title: 'Quem não entra', text: 'Bancos, seguradoras e holdings. Para eles, despesa financeira é parte do negócio e a comparação não faria sentido.' },
        { title: 'A imprecisão da medida', text: 'A conta publicada mistura juros com câmbio e tarifas. É uma aproximação.' },
        { title: 'Por que a dívida de 2020', text: 'Ela é de antes da alta dos juros. Usar a de 2025 misturaria a causa com a consequência.' },
      ],
      code: 'coverage',
    },
    {
      question: 'Quantas empresas dá para comparar?',
      text: [
        'Peguei os balanços que as empresas entregam à CVM. Das 374 que não são do setor financeiro, 235 têm o que preciso em 2020 e em 2025.',
        'Faltam 139, e isso não é detalhe. Se quem sumiu era justamente quem estava pior, a comparação fica otimista. Não sei por que faltam, então mostro o buraco.',
      ],
      found: 'Dá para comparar 235 das 374 empresas: 78 mais endividadas contra 79 menos endividadas.',
      how: [
        'Comecei com 374 empresas que entregaram balanço em algum ano de 2020 a 2025.',
        'Tirei 127 sem balanço em 2020, em 2025 ou em ambos. Sobraram 247.',
        'Tirei 12 sem cobertura calculável em um dos anos. Sobraram 235.',
        'Entre as que tinham dívida conhecida em 2020, saíram 18 das 96 mais endividadas e 28 das 107 menos endividadas.',
      ],
      notes: [
        { title: 'O que essa última conta diz', text: 'As mais endividadas não sumiram mais que as outras: 19% contra 26%. Isso reduz a preocupação, mas não a elimina, porque 77 empresas não têm dívida conhecida.' },
        { title: 'Como sei que li os balanços direito', text: 'Em todo balanço, os bens têm que ser iguais às dívidas mais o capital. Testei em cerca de 7 mil balanços: 5 não fecham, por erro na própria fonte. Se aparecer um sexto, o teste reprova.' },
        { title: 'Correções e escalas', text: 'Uma empresa pode reenviar o balanço e mudar de reais para milhares. Uso a versão mais recente e converto tudo para a mesma unidade.' },
        { title: 'O terço do meio', text: 'São 78 empresas que não entram na conta. Comparar só as pontas deixa o contraste mais claro.' },
      ],
      code: 'balance',
    },
    {
      question: 'Quem perdeu mais folga?',
      text: [
        'Se a intuição estivesse certa, a queda das mais endividadas seria a maior. Aconteceu o contrário: a cobertura caiu 0,53 nas menos endividadas e só 0,09 nas mais endividadas.',
        'Seria fácil escrever que a dívida protegeu as empresas. Antes, é preciso ver se essa diferença não é só ruído.',
      ],
      found: 'A diferença é de 0,44 a favor das mais endividadas, ainda sem margem de erro.',
      how: [
        'Para cada empresa, subtraí a cobertura de 2020 da de 2025. Se foi de 3,0 para 2,5, mudou −0,5.',
        'Em cada grupo, ordenei as mudanças e peguei a do meio.',
        'Deu −0,09 nas 78 mais endividadas e −0,53 nas 79 menos endividadas.',
        'Subtraí: −0,09 − (−0,53) = +0,44.',
      ],
      notes: [
        { title: 'Por que a empresa do meio', text: 'Quem quase não tem despesa financeira aparece com cobertura altíssima, e outras têm cobertura negativa. A média seria decidida por poucas empresas; o valor do meio não se mexe com extremos.' },
        { title: 'Uma explicação possível', text: 'Quem tinha muita folga em 2020 tinha mais para perder. Por isso, no próximo passo, uma das versões compara empresas que começaram parecidas.' },
        { title: 'E a pandemia', text: '2020 foi um ano ruim para muitas. Parte da mudança até 2025 é recuperação, e não efeito dos juros.' },
      ],
      code: 'panel',
    },
    {
      question: 'Essa diferença se sustenta?',
      text: [
        'Refiz a conta de quatro outros jeitos, mais um teste de controle. Em todos, a margem de erro atravessa o zero, ou seja, pode não haver diferença nenhuma.',
        'O controle divide as empresas pela primeira letra do nome, o que não tem relação com dívida. Ele também não acusa diferença, como deveria ser.',
      ],
      found: 'Nenhuma versão permite dizer que a dívida fez diferença, para um lado ou para o outro.',
      how: [
        'Para a margem de erro, sorteei as empresas de cada grupo 2.000 vezes, com repetição, e refiz a diferença. Ela vai de −0,63 a +1,46.',
        'Para medir o acaso, embaralhei 5.000 vezes quem era mais ou menos endividado e refiz a conta.',
        'Em 11% dos embaralhamentos, a diferença foi tão grande quanto a real. É o valor-p de 0,106.',
        'Repeti tudo nas outras versões. Em duas delas o sinal se inverte: −0,03 e −0,37.',
        'Apliquei a regra escrita antes: só conta como evidência se a margem não tocar o zero **e** o valor-p ficar abaixo de 0,05.',
      ],
      notes: [
        { title: 'Onde quase passou', text: 'Comparando só os extremos, o valor-p foi 0,018, mas a margem de erro ainda inclui zero. A regra pedia os dois.' },
        { title: 'Por que um teste de controle', text: 'Se dividir por letra do nome desse uma diferença “significativa”, o método estaria vendo coisa onde não existe.' },
        { title: 'Por que a margem é tão larga', text: 'As empresas são muito diferentes entre si. Com 78 em cada lado, algumas poucas mudam bastante o resultado.' },
        { title: 'O que “sem evidência” quer dizer', text: 'Não é prova de que a dívida não importa. É que estes dados não conseguem mostrar uma diferença, se ela existir.' },
      ],
      code: 'permutation',
    },
  ],
  conclusion: 'A dívida de 2020, sozinha, não separou quem perdeu folga de quem não perdeu. A intuição pode até estar certa, mas estes dados não a confirmam.',
  would: [
    'Não usaria só o tamanho da dívida como alerta para crédito ou investimento.',
    'Para responder melhor, acompanharia cada empresa ano a ano e separaria dívida de juro fixo da de juro variável, que é quem sente a alta.',
  ],
  change: 'Saber quanto da dívida de cada empresa acompanha os juros. Se a queda de folga aparecesse só nesse grupo, a intuição estaria certa e eu estaria medindo a coisa errada.',
  limits: [
    'São duas fotos, 2020 e 2025, e 2020 foi o ano da pandemia. Parte da mudança é recuperação.',
    'A conta usada inclui câmbio e tarifas, além de juros. É uma aproximação.',
    'Comparando só os extremos, o valor-p foi 0,018, mas a margem de erro ainda inclui zero. A regra, escrita antes, exigia os dois.',
    'Faltam 139 empresas, e não sei por quê.',
  ],
  path: [
    { table: 'DFP e cadastro da CVM', size: '374 empresas', why: 'Balanço, resultado e setor. Bancos, seguradoras e holdings ficam fora.' },
    { table: 'fct_company_year', size: 'cerca de 7 mil balanços', why: 'Uma linha por empresa e ano, com a versão mais recente do documento e valores na mesma unidade.' },
    { table: 'analyse.py', size: '235 empresas', why: 'Compara a empresa do meio de cada grupo, com margem de erro e um teste de controle.' },
  ],
}

const en: Story = {
  question: 'Did more indebted companies suffer more from rising interest rates?',
  answer:
    'I found no evidence of it in 235 listed companies. The main estimate even points the other way, but the margin of error is wide and the sign flips in two of the other four versions.',
  data: 'CVM filings, 2020 and 2025',
  tools: 'Python, dbt, bootstrap, permutation',
  context: [
    'Between 2020 and 2025, interest rates in Brazil rose a lot. Intuition says the most indebted companies suffered more, because their debt became more expensive. It is the kind of sentence people repeat without checking.',
    'Listed companies must file their accounts with CVM, the securities regulator, and the filings are public. It can be checked. I wrote the question, the groups and the decision rule before seeing any result.',
  ],
  steps: [
    {
      question: 'How to measure the squeeze?',
      text: [
        'High debt hurts most when a company cannot pay the interest. The measure I used is coverage: how many times operating profit pays the financial expenses of the year.',
        'A coverage of 3 leaves room. Below 1, the business does not even pay the interest. The number says how much space a company has before debt becomes a problem.',
      ],
      found: 'Interest coverage measures a company’s operating headroom before debt becomes a problem.',
      how: [
        'From each company’s results, I took the profit before financial expenses and taxes.',
        'I divided it by the financial expenses of the same year. A profit of 300 and expenses of 100 give a coverage of 3.',
        'When expenses are zero, the ratio does not exist. I leave it empty instead of inventing a huge number.',
        'To know who owed more, I divided gross debt in 2020 by total assets.',
        'I sorted the companies and compared the top third with the bottom third.',
      ],
      notes: [
        { title: 'Why not look at debt alone', text: 'A large company may owe a lot and pay easily. Coverage already compares what it earns with what it pays.' },
        { title: 'Who is left out', text: 'Banks, insurers and holdings. For them, financial expenses are part of the business and the comparison would make no sense.' },
        { title: 'The imprecision of the measure', text: 'The published line mixes interest with exchange rates and fees. It is an approximation.' },
        { title: 'Why debt in 2020', text: 'It comes before the rise in rates. Using 2025 would mix the cause with the consequence.' },
      ],
      code: 'coverage',
    },
    {
      question: 'How many companies can be compared?',
      text: [
        'I took the filings companies send to CVM. Of the 374 outside the financial sector, 235 have what I need in both 2020 and 2025.',
        'That leaves 139 missing, and it matters. If those that disappeared were the ones doing worst, the comparison looks better than it should. I do not know why they are missing, so I show the gap.',
      ],
      found: 'I can compare 235 of 374 companies: the 78 most indebted against the 79 least indebted.',
      how: [
        'I started with 374 companies that filed in any year from 2020 to 2025.',
        'I removed 127 with no filing for 2020, for 2025 or for both. That left 247.',
        'I removed 12 whose coverage could not be computed in one of the years. That left 235.',
        'Among those with known debt in 2020, 18 of the 96 most indebted and 28 of the 107 least indebted dropped out.',
      ],
      notes: [
        { title: 'What that last count says', text: 'The most indebted did not disappear more than the others: 19% against 26%. It eases the concern without removing it, because 77 companies have no known debt.' },
        { title: 'How I know I read the filings right', text: 'In every balance sheet, assets must equal debts plus equity. I tested about 7 thousand: 5 do not add up, due to errors at the source. If a sixth appears, the test fails.' },
        { title: 'Corrections and scales', text: 'A company may refile and switch from units to thousands. I use the latest version and convert everything to the same unit.' },
        { title: 'The middle third', text: 'It has 78 companies that are not compared. Using only the ends makes the contrast clearer.' },
      ],
      code: 'balance',
    },
    {
      question: 'Who lost more room?',
      text: [
        'If intuition were right, the drop for the most indebted would be the largest. The opposite happened: coverage fell 0.53 for the least indebted and only 0.09 for the most indebted.',
        'It would be easy to write that debt protected companies. First, I need to see whether the difference is just noise.',
      ],
      found: 'The difference is 0.44 in favour of the most indebted, still without a margin of error.',
      how: [
        'For each company, I subtracted coverage in 2020 from coverage in 2025. From 3.0 to 2.5 is a change of −0.5.',
        'In each group, I sorted the changes and took the middle one.',
        'It gave −0.09 for the 78 most indebted and −0.53 for the 79 least indebted.',
        'I subtracted: −0.09 − (−0.53) = +0.44.',
      ],
      notes: [
        { title: 'Why the middle company', text: 'Companies with almost no financial expenses show huge coverage, and others are negative. A few of them would decide the average; the middle value does not move with extremes.' },
        { title: 'One possible explanation', text: 'Those with a lot of room in 2020 had more to lose. That is why, in the next step, one version compares companies that started alike.' },
        { title: 'And the pandemic', text: '2020 was a bad year for many. Part of the change up to 2025 is recovery, not the effect of interest rates.' },
      ],
      code: 'panel',
    },
    {
      question: 'Does the difference hold?',
      text: [
        'I redid the calculation in four other ways, plus a control test. In all of them the margin of error crosses zero, so there may be no difference at all.',
        'The control splits companies by the first letter of their name, which has nothing to do with debt. It shows no difference either, as it should.',
      ],
      found: 'No version allows me to say that debt made a difference, one way or the other.',
      how: [
        'For the margin of error, I drew the companies of each group 2,000 times with replacement and redid the difference. It goes from −0.63 to +1.46.',
        'To measure chance, I shuffled 5,000 times who was more or less indebted and redid the calculation.',
        'In 11% of the shuffles, the difference was as large as the real one. That is the p-value of 0.106.',
        'I repeated everything for the other versions. In two of them the sign flips: −0.03 and −0.37.',
        'I applied the rule written beforehand: it only counts as evidence if the margin does not touch zero **and** the p-value is below 0.05.',
      ],
      notes: [
        { title: 'Where it almost passed', text: 'Comparing only the extremes, the p-value was 0.018, but the margin of error still includes zero. The rule asked for both.' },
        { title: 'Why a control test', text: 'If splitting by first letter gave a “significant” difference, the method would be seeing things that are not there.' },
        { title: 'Why the margin is so wide', text: 'Companies differ a lot from one another. With 78 on each side, a few of them move the result considerably.' },
        { title: 'What “no evidence” means', text: 'It does not prove that debt does not matter. It means these data cannot show a difference, if there is one.' },
      ],
      code: 'permutation',
    },
  ],
  conclusion: 'Debt in 2020 alone did not separate those who lost room from those who did not. Intuition may still be right, but these data do not confirm it.',
  would: [
    'I would not use the size of the debt alone as a warning for credit or investment.',
    'For a better answer, I would follow each company year by year and separate fixed-rate debt from floating-rate debt, which is what feels the rise.',
  ],
  change: 'Knowing how much of each company’s debt follows interest rates. If the loss of room appeared only in that group, intuition would be right and I would be measuring the wrong thing.',
  limits: [
    'These are two snapshots, 2020 and 2025, and 2020 was the pandemic year. Part of the change is recovery.',
    'The line used includes exchange rates and fees besides interest. It is an approximation.',
    'Comparing only the extremes, the p-value was 0.018, but the margin of error still includes zero. The rule, written beforehand, asked for both.',
    'There are 139 companies missing, and I do not know why.',
  ],
  path: [
    { table: 'CVM filings and registry', size: '374 companies', why: 'Balance sheet, results and sector. Banks, insurers and holdings are left out.' },
    { table: 'fct_company_year', size: 'about 7 thousand filings', why: 'One row per company and year, with the latest version of the document and amounts in the same unit.' },
    { table: 'analyse.py', size: '235 companies', why: 'Compares the middle company of each group, with a margin of error and a control test.' },
  ],
}

export const story: StoryModule['story'] = { pt, en }
export { figures }
export const dataFile = 'web/src/data/p06.json'
export const links: StoryModule['links'] = [
  { label: { pt: 'Análise', en: 'Analysis' }, path: ESTIMATE },
  { label: { pt: 'Modelo SQL', en: 'SQL model' }, path: 'projects/01-retail-analytics/dbt_project/models/marts/fct_company_year.sql' },
  { label: { pt: 'Decisão', en: 'Decision' }, path: 'docs/decisions/0011-cvm-leverage-and-interest-coverage-design.md' },
]
