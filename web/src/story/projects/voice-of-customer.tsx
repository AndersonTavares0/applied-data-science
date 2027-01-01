import { p03 } from '../../data/p03'
import { Dumbbell, Plot, RowName, Squares, Text, Tip, VLine, below, tone, useFig } from '../figures/kit'
import type { Both, FigDef, Story, StoryModule } from '../types'

const ANALYSIS = 'projects/03-voice-of-customer/scripts/analyze_reviews.py'

const topicName: Record<number, Both> = {
  0: { pt: 'Prazo ou não chegou', en: 'Deadline or never arrived' },
  1: { pt: 'Qualidade e reembolso', en: 'Quality and refund' },
  2: { pt: 'Não recebi, faltou item', en: 'Not received, item missing' },
  3: { pt: 'Espera e transportadora', en: 'Waiting and carrier' },
  4: { pt: 'Item errado ou com defeito', en: 'Wrong or faulty item' },
  5: { pt: 'Compra em geral', en: 'Purchase in general' },
}
/** Shared by five of the six groups, and a seller name replaced when the data were anonymised. */
const HIDDEN = ['produto', 'lannister']
const terms = (topic: number, count: number) =>
  p03.tables.topic_terms.filter((row) => row.topic === topic && !HIDDEN.includes(row.term)).slice(0, count).map((row) => row.term)

function WhoComplains() {
  const { p, n } = useFig()
  const { late, on_time } = p03.by_outcome
  const cases = [
    { name: p('Chegou atrasado', 'Arrived late'), rate: late.low_star_comment_rate_pct, c: 'sel' as const },
    { name: p('Chegou no prazo', 'Arrived on time'), rate: on_time.low_star_comment_rate_pct, c: 'mark' as const },
  ]
  return (
    <div className="p3-two" role="img" aria-label={p('Deixam nota 1 ou 2 com comentário 42 em cada 100 pedidos atrasados e 7 em cada 100 pedidos no prazo.', '42 in 100 late orders and 7 in 100 on-time orders end with a score of 1 or 2 and a comment.')}>
      {cases.map(({ name, rate, c }) => (
        <div key={name}>
          <p className="s-sub">{name}</p>
          <Squares total={100} on={Math.round(rate)} c={c} />
          <p className="p3-count"><b>{n(rate)}</b> {p('em cada 100', 'in 100')}</p>
        </div>
      ))}
    </div>
  )
}

function Topics() {
  const { lang } = useFig()
  return (
    <dl className="p3-topics">
      {[0, 3, 2, 4, 1, 5].map((topic) => (
        <div key={topic}>
          <dt>{topicName[topic][lang]}</dt>
          <dd lang="pt-BR">{terms(topic, 4).map((term) => <span key={term}>{term}</span>)}</dd>
        </div>
      ))}
    </dl>
  )
}

const byChange = [...p03.tables.topic_prevalence].sort((a, b) => b.diff_pp - a.diff_pp)

function Shift() {
  const { p, n, s, lang } = useFig()
  const X = (v: number) => ((v + 36) / 76) * 100
  return (
    <Plot h={300} pad={[0, 46, 28, 190]} rows interactive label={p('Mudança de cada assunto quando o pedido atrasa. Prazo ou não chegou: mais 33 pontos. Item errado ou com defeito: menos 28.', 'Change in each subject when the order is late. Deadline or never arrived: plus 33 points. Wrong or faulty item: minus 28.')}>
      {[-30, -15, 0, 15, 30].map((v) => <VLine key={v} x={X(v)} strong={v === 0} />)}
      {byChange.map((row, i) => {
        const y = ((i + 0.5) / byChange.length) * 100
        const v = row.diff_pp
        const hot = Math.abs(v) > 20
        const c = hot ? (v > 0 ? 'sel' : 'mark') : 'ctx'
        return (
          <div key={row.topic}>
            <i className="absolute s-growx" style={{ transformOrigin: v > 0 ? 'left' : 'right', left: `${Math.min(X(0), X(v))}%`, width: `${Math.abs(X(v) - X(0))}%`, top: `${y}%`, height: 22, marginTop: -11, borderRadius: v > 0 ? '0 4px 4px 0' : '4px 0 0 4px', background: tone(c) }} />
            <Text x={X(v)} y={y} at={v > 0 ? 'l' : 'r'} strong size={16} style={{ padding: '0 9px' }}><span className="s-halo">{s(v, 0)}</span></Text>
            <RowName y={y} w={172} strong={hot} note={`${n(row.on_time_share_pct)}% → ${n(row.late_share_pct)}%`}>{topicName[row.topic][lang]}</RowName>
          </div>
        )
      })}
      {byChange.map((row, i) => (
        <div
          key={`tip-${row.topic}`}
          className="s-hit-row"
          style={{ top: `${(i / byChange.length) * 100}%`, height: `${100 / byChange.length}%` }}
        >
          <Tip
            x={0}
            w={100}
            side="c"
            lines={[
              topicName[row.topic][lang],
              p(`No prazo: ${n(row.on_time_share_pct, 1)}% · Atrasado: ${n(row.late_share_pct, 1)}%`, `On time: ${n(row.on_time_share_pct, 1)}% · Late: ${n(row.late_share_pct, 1)}%`),
              p(`Diferença: ${s(row.diff_pp, 1)} p.p. (IC 95%: ${s(row.ci_low_pp, 1)} a ${s(row.ci_high_pp, 1)})`, `Diff: ${s(row.diff_pp, 1)} pp (95% CI: ${s(row.ci_low_pp, 1)} to ${s(row.ci_high_pp, 1)})`),
            ]}
          />
        </div>
      ))}
      <Text x={X(0)} y={below()} v="t" strong>{p('não muda', 'no change')}</Text>
      <Text x={0} y={below()} at="l" v="t" soft extra>← {p('cai', 'falls')}</Text>
      <Text x={100} y={below()} at="r" v="t" soft extra>{p('cresce', 'grows')} →</Text>
    </Plot>
  )
}

const themes: Both[] = [{ pt: 'Prazo e espera', en: 'Deadline and waiting' }, { pt: 'Produto', en: 'Product' }]

function TwoCounts() {
  const { p, lang } = useFig()
  return (
    <Dumbbell
      max={72}
      ticks={[0, 20, 40, 60]}
      unit="%"
      rowHeight={28}
      nameWidth={150}
      legend={[[p('Chegou no prazo', 'Arrived on time'), 'ctx'], [p('Chegou atrasado (prazo em vermelho)', 'Arrived late (deadline in red)'), 'mark']]}
      label={p('Com seis ou quatro assuntos, prazo e espera cresce cerca de 30 pontos entre os atrasados, e produto cai de 36 a 40.', 'With six or four subjects, deadline and waiting grows about 30 points among late orders, and product falls by 36 to 40.')}
      rows={themes.flatMap((theme, i) =>
        ([[6, p03.groups], [4, p03.groups_k4]] as const).map(([k, rows]) => ({
          name: theme[lang],
          note: p(`com ${k} assuntos`, `with ${k} subjects`),
          from: rows[i].on_time_share_pct,
          to: rows[i].late_share_pct,
          hot: i === 0,
        })),
      )}
    />
  )
}

const figures: FigDef[] = [
  {
    title: { pt: 'Pedidos com nota 1 ou 2 e comentário', en: 'Orders with a score of 1 or 2 and a comment' },
    sub: { pt: 'Em cada situação de entrega', en: 'By delivery outcome' },
    Body: WhoComplains,
    code: ANALYSIS,
    table: ({ p, n }) => ({
      head: [p('Entrega', 'Delivery'), p('Pedidos', 'Orders'), p('Com comentário', 'With a comment'), p('Nota 1 ou 2 e comentário', 'Score 1 or 2 and a comment'), p('Parcela', 'Share')],
      rows: ([[p('Atrasada', 'Late'), p03.by_outcome.late], [p('No prazo', 'On time'), p03.by_outcome.on_time]] as const).map(([name, row]) => [name, n(row.orders), n(row.with_comment), n(row.low_star_comments), `${n(row.low_star_comment_rate_pct, 1)}%`]),
    }),
  },
  {
    title: { pt: 'Os seis grupos e suas palavras mais comuns', en: 'The six groups and their most common words' },
    sub: { pt: 'O nome é minha leitura; as palavras vêm do modelo', en: 'The name is my reading; the words come from the model, in Portuguese' },
    note: { pt: 'Tirei da lista “produto”, comum a quase todos os grupos, e um nome trocado por anonimização.', en: 'I left out “produto” (product), common to almost every group, and a name replaced for anonymity.' },
    Body: Topics,
    code: ANALYSIS,
    table: ({ p, n, lang }) => ({
      head: [p('Assunto', 'Subject'), p('Comentários', 'Comments'), p('Dez palavras mais comuns', 'Ten most common words')],
      rows: p03.tables.topic_prevalence.map((row) => [topicName[row.topic][lang], n(row.n), p03.tables.topic_terms.filter((t) => t.topic === row.topic).slice(0, 10).map((t) => t.term).join(', ')]),
    }),
  },
  {
    title: { pt: 'Quanto cada assunto muda quando o pedido atrasa', en: 'How much each subject changes when the order is late' },
    sub: { pt: 'Em pontos percentuais; abaixo do nome, de quanto para quanto. Toque, passe o mouse ou use Tab para ver cada assunto', en: 'In percentage points; below the name, from what to what. Tap, hover or press Tab to inspect each subject' },
    Body: Shift,
    wide: true,
    code: ANALYSIS,
    table: ({ p, n, s, lang }) => ({
      head: [p('Assunto', 'Subject'), p('No prazo', 'On time'), p('Atrasado', 'Late'), p('Diferença', 'Difference'), p('Margem de 95%', '95% margin')],
      rows: byChange.map((row) => [topicName[row.topic][lang], `${n(row.on_time_share_pct, 1)}%`, `${n(row.late_share_pct, 1)}%`, s(row.diff_pp), `${s(row.ci_low_pp)} ${p('a', 'to')} ${s(row.ci_high_pp)}`]),
    }),
  },
  {
    title: { pt: 'A mesma comparação, com seis e com quatro assuntos', en: 'The same comparison, with six and with four subjects' },
    sub: { pt: 'Assuntos somados em dois grandes temas', en: 'Subjects added up into two broad themes' },
    Body: TwoCounts,
    code: ANALYSIS,
    table: ({ p, n, s, lang }) => ({
      head: [p('Tema', 'Theme'), p('Assuntos', 'Subjects'), p('No prazo', 'On time'), p('Atrasado', 'Late'), p('Diferença', 'Difference')],
      rows: ([[6, p03.groups], [4, p03.groups_k4]] as const).flatMap(([k, rows]) => [...themes, { pt: 'Misto ou geral', en: 'Mixed or general' }].map((theme, i) => [theme[lang], String(k), `${n(rows[i].on_time_share_pct, 1)}%`, `${n(rows[i].late_share_pct, 1)}%`, s(rows[i].diff_pp)])),
    }),
  },
]

const pt: Story = {
  question: 'Do que reclama quem recebe o pedido atrasado?',
  answer: 'Principalmente do prazo, com 57% das reclamações escritas; entre quem recebeu em dia, o produto lidera com 48%. Vale para quem escreveu nota 1 ou 2, em tópicos automáticos ainda não revisados por humanos.',
  data: '9.139 comentários da Olist',
  tools: 'Python, scikit-learn, LDA',
  context: [
    'Uma nota 1 diz que o cliente está insatisfeito, mas não diz por quê. Se todas as reclamações caem na mesma fila, quem não recebeu o pacote e quem recebeu a cor errada são atendidos pela mesma equipe.',
    'Os comentários estão em português, escritos às pressas, com erro de digitação e abreviação. Quis ver se dá para separar os assuntos sem ler um por um, e se o atraso muda do que a pessoa fala.',
  ],
  steps: [
    {
      question: 'Pedido atrasado gera mais reclamação?',
      text: [
        'A nota diz que o cliente ficou insatisfeito, mas não diz por quê. O comentário diz. Então olhei só quem deu nota 1 ou 2 e escreveu alguma coisa.',
        'Entre os pedidos atrasados, 42% terminam assim. Entre os entregues no prazo, 7%.',
      ],
      found: 'Entre os atrasados, a proporção de reclamações escritas é quase seis vezes maior.',
      how: [
        'Separei os 96.476 pedidos entregues em atrasados (6.535) e no prazo (89.941).',
        'Em cada grupo, contei os que têm nota 1 ou 2 e um comentário: 2.747 e 6.490.',
        'Dividi: 2.747 ÷ 6.535 = 42,0%. E 6.490 ÷ 89.941 = 7,2%.',
        'Dos 9.237 comentários, tirei 98 com menos de duas palavras depois da limpeza. Sobraram 9.139 para ler.',
      ],
      notes: [
        { title: 'Por que comparar proporções', text: 'Em quantidade, há mais reclamações de pedidos pontuais, porque eles são 93% do total. Só a proporção mostra que o atraso pesa.' },
        { title: 'Pedidos com mais de uma avaliação', text: 'São 547. Fico com a mais recente, para o mesmo pedido não contar em dobro.' },
        { title: 'Quem não aparece aqui', text: 'Quem ficou insatisfeito e não escreveu. O resultado descreve quem reclamou por escrito, não todos os clientes.' },
        { title: 'Atraso também faz escrever mais', text: 'Deixam algum comentário 58% dos atrasados e 39% dos pontuais. Parte da diferença vem daí.' },
      ],
      code: 'normalizeText',
    },
    {
      question: 'Quais são os assuntos?',
      text: [
        'Ler 9 mil comentários um a um não dá. Usei um modelo que junta textos com palavras parecidas, sem ninguém dizer antes quais são os assuntos.',
        'Ele devolve grupos de palavras, e os nomes fui eu que dei. Repare no terceiro: “recebi” e “não recebi” caem juntos, porque o modelo conta palavras e não entende a frase.',
      ],
      found: 'São seis assuntos, e um deles mistura quem não recebeu nada com quem recebeu faltando algo.',
      how: [
        'Passei tudo para minúsculas e tirei acentos, links, números e pontuação.',
        'Tirei palavras que não dizem nada, como “de” e “para”. O “não” ficou.',
        'Contei palavras e pares de palavras que aparecem em pelo menos 20 comentários.',
        'O modelo procurou seis grupos de palavras que costumam aparecer juntas.',
        'Cada comentário foi para o grupo que mais combina com ele. Li as palavras mais fortes de cada grupo e dei um nome.',
      ],
      notes: [
        { title: 'Por que mantive o “não”', text: 'É comum apagar palavras curtas antes da análise. Aqui isso transformaria “não recebi” em “recebi”, o contrário do que a pessoa disse.' },
        { title: 'O modelo não sabe quem atrasou', text: 'Ele agrupa só pelo texto. A informação de atraso entra depois, para não induzir a diferença que eu quero medir.' },
        { title: 'Comentário com dois assuntos', text: 'Acontece bastante. Em um de cada quatro comentários, nenhum grupo passa de metade do peso. Colocar cada um em um grupo só é uma simplificação.' },
        { title: 'O que ainda falta', text: 'Duas pessoas lerem uma amostra de 192 comentários e dizerem se concordam com os nomes. O material está pronto; a leitura não foi feita.' },
      ],
      code: 'topicModel',
    },
    {
      question: 'A reclamação muda quando atrasa?',
      text: [
        'Muda de assunto. “Prazo ou não chegou” vai de 14% para 47% das reclamações. “Item errado ou com defeito”, a queixa mais comum de quem recebeu em dia, cai de 32% para 3%.',
        'Isso não quer dizer que o pedido atrasado vem com menos defeito. Quer dizer que, quando atrasa, é do atraso que a pessoa fala.',
      ],
      found: 'Quem recebe atrasado fala do prazo. Quem recebe em dia fala do produto.',
      how: [
        'Voltei a cada comentário e marquei se o pedido atrasou: 2.711 sim, 6.428 não.',
        'Em cada lado, calculei a parcela de cada assunto. “Prazo ou não chegou” são 1.270 de 2.711 e 873 de 6.428.',
        'Subtraí uma da outra: 46,8% − 13,6% = 33,3 pontos.',
        'Calculei a margem de erro da diferença: de 31,2 a 35,3 pontos.',
      ],
      notes: [
        { title: 'Por que comparar fatias', text: 'Há mais comentários de pedidos pontuais do que de atrasados. Comparar quantidades misturaria isso com o assunto.' },
        { title: 'O que quase não muda', text: '“Espera e transportadora” vai de 11% para 10%, e a margem inclui zero. Curioso, porque parece assunto de atraso. Muita gente reclama da espera mesmo recebendo no prazo.' },
        { title: 'Uma parcela sobe, outra desce', text: 'As fatias somam 100%. Se o prazo cresce muito, os outros assuntos têm que encolher, mesmo que ninguém tenha deixado de reclamar deles.' },
        { title: 'Por que não digo “causa”', text: 'O modelo agrupa palavras. Ele mostra do que as pessoas falam, não o que estragou a experiência delas.' },
      ],
      code: 'proportions',
    },
    {
      question: 'E se eu tivesse separado de outro jeito?',
      text: [
        'O número de assuntos fui eu que escolhi. Se o resultado só aparecesse com seis, seria uma invenção minha. Refiz com quatro.',
        'Os níveis mudam alguns pontos, mas a história é a mesma: prazo cresce cerca de 30 pontos entre os atrasados, e produto cai mais de 35.',
      ],
      found: 'O contraste entre prazo e produto aparece nas duas contagens.',
      how: [
        'Juntei os assuntos em dois grandes temas: “prazo e espera” e “produto”. O que mistura os dois ficou à parte.',
        'Com seis assuntos, prazo e espera vai de 24,8% para 57,3%. Com quatro, de 31,9% para 61,5%.',
        'Produto vai de 47,9% para 7,7% com seis, e de 42,0% para 6,2% com quatro.',
        'Refiz também o modelo de seis assuntos com outros quatro pontos de partida, para ver se os grupos se repetem.',
      ],
      notes: [
        { title: 'Onde o modelo é frágil', text: 'Mudando o ponto de partida, muitos comentários trocam de grupo. A concordância entre versões é de 0,19, em uma escala em que 1 é idêntico.' },
        { title: 'O que isso muda', text: 'Confio na diferença entre prazo e produto. Não usaria o modelo para decidir sozinho o assunto de um comentário específico.' },
        { title: 'Por que seis, então', text: 'Seis já era minha escolha inicial. A medida automática de qualidade preferia quatro ou cinco, mas mantive seis porque separa “qualidade” de “item errado”, que pedem atendimentos diferentes.' },
        { title: 'E o grupo que mistura', text: 'Se eu contasse “não recebi, faltou item” como atraso, a parcela seria de 81% contra 43%. Deixei fora, para não escolher o lado que me favorecia.' },
      ],
      code: 'fourTopics',
    },
  ],
  conclusion: 'Nas reclamações escritas, quem recebe atrasado fala do prazo e quem recebe em dia fala do produto. Faz sentido atender os dois em filas separadas.',
  would: [
    'Separaria o atendimento pela situação da entrega, que a empresa já conhece antes de ler o comentário. Atrasado vai para quem rastreia o pacote; entregue no prazo, para quem faz troca.',
    'Nem precisaria do modelo para isso. Ele serviu para mostrar que a separação faz sentido.',
  ],
  change: 'Duas pessoas lendo a amostra e discordando dos nomes que dei. Se elas não reconhecessem “prazo” e “produto” nos textos, a conclusão cairia.',
  limits: [
    'Os nomes dos assuntos são minha leitura das palavras mais frequentes. Falta conferir com duas pessoas lendo uma amostra; o material já está pronto.',
    'Os grupos não são estáveis. Refazendo o modelo com outro ponto de partida, muitos comentários trocam de assunto. Só testei o contraste geral trocando seis assuntos por quatro.',
    'Só aparece quem escreveu. Isso não representa todos os clientes, nem os satisfeitos.',
  ],
  path: [
    { table: 'order_reviews', size: '99.224 linhas', why: 'Alguns pedidos têm mais de uma avaliação. Fico com a mais recente, senão 547 pedidos contariam em dobro.' },
    { table: 'texto limpo', size: '9.139 comentários', why: 'Sem acentos, números e palavras sem conteúdo. O “não” fica.' },
    { table: 'analyze_reviews.py', size: '6 assuntos', why: 'O modelo agrupa os textos sem saber quais pedidos atrasaram. Só depois cruzo os grupos com a entrega.' },
  ],
}

const en: Story = {
  question: 'What do customers with late orders complain about?',
  answer: 'Mostly the deadline, with 57% of written complaints; among on-time orders, the product leads with 48%. This covers only written 1–2 star reviews, grouped by an unsupervised model not yet checked by human raters.',
  data: '9,139 Olist comments',
  tools: 'Python, scikit-learn, LDA',
  context: [
    'A score of 1 says the customer is unhappy, but not why. If every complaint falls into the same queue, someone who never got the parcel and someone who got the wrong colour are served by the same team.',
    'The comments are in Portuguese, written in a hurry, with typos and abbreviations. I wanted to see whether the subjects can be separated without reading them one by one, and whether a delay changes what people talk about.',
  ],
  steps: [
    {
      question: 'Do late orders bring more complaints?',
      text: [
        'The score says the customer was unhappy, but not why. The comment does. So I looked only at those who gave a 1 or 2 and wrote something.',
        'Among late orders, 42% end that way. Among those delivered on time, 7%.',
      ],
      found: 'Among late orders, the share of written complaints is almost six times higher.',
      how: [
        'I split the 96,476 delivered orders into late (6,535) and on time (89,941).',
        'In each group, I counted those with a score of 1 or 2 and a comment: 2,747 and 6,490.',
        'I divided: 2,747 ÷ 6,535 = 42.0%. And 6,490 ÷ 89,941 = 7.2%.',
        'From the 9,237 comments, I removed 98 with fewer than two words after cleaning. That left 9,139 to read.',
      ],
      notes: [
        { title: 'Why compare shares', text: 'In absolute numbers, more complaints come from on-time orders, because they are 93% of the total. Only the share shows that delay matters.' },
        { title: 'Orders with more than one review', text: 'There are 547. I keep the latest, so one order does not count twice.' },
        { title: 'Who is missing here', text: 'Those who were unhappy and wrote nothing. The result describes people who complained in writing, not every customer.' },
        { title: 'Delay also makes people write more', text: 'Some comment is left on 58% of late orders and 39% of on-time ones. Part of the difference comes from that.' },
      ],
      code: 'normalizeText',
    },
    {
      question: 'What are the subjects?',
      text: [
        'Reading 9 thousand comments one by one is not feasible. I used a model that groups texts with similar words, without anyone naming the subjects beforehand.',
        'It returns groups of words, and I gave them names. Look at the third one: “recebi” (I received) and “nao recebi” (I did not receive) fall together, because the model counts words and does not understand the sentence.',
      ],
      found: 'There are six subjects, and one of them mixes people who received nothing with people missing an item.',
      how: [
        'I turned everything to lower case and removed accents, links, numbers and punctuation.',
        'I removed words that say nothing, such as “de” and “para”. The word “não” (not) stayed.',
        'I counted words and pairs of words that appear in at least 20 comments.',
        'The model looked for six groups of words that tend to appear together.',
        'Each comment went to the group that fits it best. I read the strongest words of each group and gave it a name.',
      ],
      notes: [
        { title: 'Why I kept the word “not”', text: 'Short words are often dropped before this kind of analysis. Here that would turn “I did not receive” into “I received”, the opposite of what the person said.' },
        { title: 'The model does not know who was late', text: 'It groups by text alone. The delay is added afterwards, so it cannot induce the difference I want to measure.' },
        { title: 'Comments with two subjects', text: 'It happens a lot. In one in four comments, no group holds more than half of the weight. Putting each in a single group is a simplification.' },
        { title: 'What is still missing', text: 'Two people reading a sample of 192 comments and saying whether they agree with the names. The material is ready; the reading has not been done.' },
      ],
      code: 'topicModel',
    },
    {
      question: 'Does the complaint change with a delay?',
      text: [
        'The subject changes. “Deadline or never arrived” goes from 14% to 47% of complaints. “Wrong or faulty item”, the most common one among on-time orders, falls from 32% to 3%.',
        'This does not mean late orders have fewer defects. It means that, when an order is late, the delay is what people talk about.',
      ],
      found: 'Those served late talk about the deadline. Those served on time talk about the product.',
      how: [
        'I went back to each comment and marked whether the order was late: 2,711 yes, 6,428 no.',
        'On each side, I computed the share of each subject. “Deadline or never arrived” is 1,270 of 2,711 and 873 of 6,428.',
        'I subtracted one from the other: 46.8% − 13.6% = 33.3 points.',
        'I computed the margin of error of the difference: 31.2 to 35.3 points.',
      ],
      notes: [
        { title: 'Why compare shares', text: 'There are more comments from on-time orders than from late ones. Comparing counts would mix that with the subject.' },
        { title: 'What barely changes', text: '“Waiting and carrier” goes from 11% to 10%, and the margin includes zero. Odd, since it sounds like a delay subject. Many people complain about the wait even when served on time.' },
        { title: 'One share rises, another falls', text: 'Shares add up to 100%. If the deadline grows a lot, the others must shrink, even if nobody stopped complaining about them.' },
        { title: 'Why I do not say “cause”', text: 'The model groups words. It shows what people talk about, not what ruined their experience.' },
      ],
      code: 'proportions',
    },
    {
      question: 'What if I had split them differently?',
      text: [
        'I chose the number of subjects. If the result only appeared with six, it would be my own invention. I redid it with four.',
        'The levels move a few points, but the story is the same: deadline grows about 30 points among late orders, and product falls by over 35.',
      ],
      found: 'The contrast between deadline and product appears in both counts.',
      how: [
        'I joined the subjects into two broad themes: “deadline and waiting” and “product”. Whatever mixes both stayed apart.',
        'With six subjects, deadline and waiting goes from 24.8% to 57.3%. With four, from 31.9% to 61.5%.',
        'Product goes from 47.9% to 7.7% with six, and from 42.0% to 6.2% with four.',
        'I also reran the six-subject model from four other starting points, to see if the groups repeat.',
      ],
      notes: [
        { title: 'Where the model is fragile', text: 'With another starting point, many comments switch groups. Agreement between versions is 0.19, on a scale where 1 is identical.' },
        { title: 'What that changes', text: 'I trust the difference between deadline and product. I would not let the model decide the subject of one specific comment.' },
        { title: 'Why six, then', text: 'Six was already my initial choice. The automatic quality measure preferred four or five, but I kept six because it separates “quality” from “wrong item”, which need different handling.' },
        { title: 'And the mixed group', text: 'If I counted “not received, item missing” as delay, the share would be 81% against 43%. I left it out, so as not to pick the side that favoured me.' },
      ],
      code: 'fourTopics',
    },
  ],
  conclusion: 'In written complaints, those served late talk about the deadline and those served on time talk about the product. It makes sense to handle them in separate queues.',
  would: [
    'I would split customer service by delivery status, which the company knows before reading the comment. Late orders go to those who track parcels; on-time ones to those who handle exchanges.',
    'The model would not even be needed for that. It served to show that the split makes sense.',
  ],
  change: 'Two people reading the sample and disagreeing with my names. If they did not recognise “deadline” and “product” in the texts, the conclusion would fall.',
  limits: [
    'The names of the subjects are my reading of the most frequent words. Two people still have to check a sample; the material is ready.',
    'The groups are not stable. Rerunning the model from another starting point, many comments change subject. I only tested the overall contrast by swapping six subjects for four.',
    'Only those who wrote appear. They do not represent every customer, nor the satisfied ones.',
  ],
  path: [
    { table: 'order_reviews', size: '99,224 rows', why: 'Some orders have more than one review. I keep the latest, or 547 orders would count twice.' },
    { table: 'clean text', size: '9,139 comments', why: 'No accents, numbers or empty words. The word “não” (not) stays.' },
    { table: 'analyze_reviews.py', size: '6 subjects', why: 'The model groups the texts without knowing which orders were late. Only then do I match the groups with the delivery.' },
  ],
}

export const story: StoryModule['story'] = { pt, en }
export { figures }
export const dataFile = 'web/src/data/p03.json'
export const links: StoryModule['links'] = [
  { label: { pt: 'Análise', en: 'Analysis' }, path: ANALYSIS },
  { label: { pt: 'Decisão', en: 'Decision' }, path: 'docs/decisions/0019-relabel-refit-complaint-topics.md' },
]
