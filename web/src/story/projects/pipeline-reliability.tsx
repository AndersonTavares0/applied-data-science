import { useState } from 'react'
import { p07 } from '../../data/p07'
import { Choice, Dot, HLine, Line, Lines, Plot, Reading, Split, Text, Tip, below, tone, useFig } from '../figures/kit'
import type { Both, FigDef, Story, StoryModule } from '../types'

const SUMMARY = 'projects/07-pipeline-reliability/scripts/analyze_trials.py'
const HARNESS = 'projects/07-pipeline-reliability/src/reliability/harness.py'

const stageName: Record<string, Both> = {
  deps_install: { pt: 'Instalar dependências', en: 'Install dependencies' },
  lint: { pt: 'Conferir o estilo do código', en: 'Check code style' },
  pytest: { pt: 'Testes em Python', en: 'Python tests' },
  offline_contract: { pt: 'Conferir os dados do site', en: 'Check the site data' },
  dbt_ci: { pt: 'Criar e testar as tabelas', en: 'Build and test the tables' },
  backup_verify: { pt: 'Backup e restauração', en: 'Backup and restore' },
  fingerprint: { pt: 'Impressão digital', en: 'Fingerprint' },
}

/** The first 64 bits of the result's SHA-256, drawn as an 8×8 pattern. */
const pattern = [...p07.rq1.artifact_fingerprint.slice(0, 16)]
  .flatMap((hex) => [...parseInt(hex, 16).toString(2).padStart(4, '0')])
  .map((bit, i) => (bit === '1' ? `M${i % 8} ${Math.floor(i / 8)}h1v1h-1z` : ''))
  .join('')

function Fingerprints() {
  const { p, n } = useFig()
  return (
    <div
      className="p7-prints"
      role="img"
      aria-label={p('Dez execuções. O tempo varia de 27 a 44 segundos, e a impressão digital do resultado é a mesma nas dez.', 'Ten runs. The time goes from 27 to 44 seconds, and the fingerprint of the result is the same in all ten.')}
    >
      {p07.rq1.trials.map((trial) => (
        <div key={trial.trial_id}>
          <svg viewBox="-1 -1 10 10" shapeRendering="crispEdges" aria-hidden="true">
            <path fill={tone('sel')} d={pattern} />
          </svg>
          <span>{n(trial.rebuild_seconds)} s</span>
        </div>
      ))}
    </div>
  )
}

function Stages() {
  const { p, n, lang } = useFig()
  const total = p07.rq1.stages.reduce((sum, stage) => sum + stage.median_s, 0)
  let start = 0
  return (
    <div className="p7-stages" role="img" aria-label={p('Sete etapas em sequência. Criar e testar as tabelas é a mais longa, com 12,9 segundos.', 'Seven stages in sequence. Building and testing the tables is the longest, 12.9 seconds.')}>
      {p07.rq1.stages.map((stage) => {
        const width = (stage.median_s / total) * 100
        const left = start
        start += width
        const end = left > 80
        return (
          <div key={stage.stage}>
            <span className="s-bars-n">{stageName[stage.stage][lang]}</span>
            <span className="p7-lane">
              <i className="s-growx" style={{ left: `${left}%`, width: `max(3px, ${width}%)`, background: tone(stage.stage === 'dbt_ci' ? 'sel' : 'mark'), animationDelay: `${left * 18}ms`, animationDuration: `${Math.max(width * 18, 80)}ms`, animationTimingFunction: 'linear' }} />
              {width > 14 ? (
                <Text x={left + width / 2} y={50} strong style={{ color: stage.stage === 'dbt_ci' ? 'var(--s-on-sel)' : 'var(--s-on-mark)', animationDelay: `${(left + width) * 18}ms` }}>{n(stage.median_s, 1)} s</Text>
              ) : (
                <Text x={end ? left : left + width} y={50} at={end ? 'r' : 'l'} soft style={{ padding: '0 8px' }}>{n(stage.median_s, 1)} s</Text>
              )}
            </span>
          </div>
        )
      })}
    </div>
  )
}

const boxes: Both[] = [
  { pt: 'Instalar', en: 'Install' },
  { pt: 'Estilo', en: 'Style' },
  { pt: 'Testes em Python', en: 'Python tests' },
  { pt: 'Dados do site', en: 'Site data' },
  { pt: 'Criar e testar tabelas', en: 'Build and test tables' },
  { pt: 'Backup', en: 'Backup' },
  { pt: 'Digital', en: 'Print' },
  { pt: 'Data da pesquisa', en: 'Survey date' },
]
const faults = [
  {
    at: -1,
    name: { pt: 'Nada', en: 'Nothing' },
    text: { pt: 'Sem falha, as etapas rodam em ordem e o resultado final é sempre o mesmo.', en: 'With no fault, the stages run in order and the final result is always the same.' },
  },
  {
    at: 5,
    name: { pt: 'Cortar o backup', en: 'Cut the backup' },
    text: { pt: 'Cortei o arquivo de backup pela metade. Quem percebe é uma checagem com a mesma ideia da etapa de backup: a assinatura do arquivo deixa de bater com a registrada.', en: 'I cut the backup file in half. What notices is a check built on the same idea as the backup stage: the signature of the file no longer matches the recorded one.' },
  },
  {
    at: 4,
    name: { pt: 'Nota 9 de 5', en: 'Score 9 of 5' },
    text: { pt: 'Coloquei uma nota 9 em uma coluna que só aceita de 1 a 5. Nada trava na leitura do arquivo; quem percebe são os testes das tabelas.', en: 'I put a score of 9 in a column that only takes 1 to 5. Nothing breaks when the file is read; the table tests are what notice.' },
  },
  {
    at: 7,
    name: { pt: 'Dado velho', en: 'Old data' },
    text: { pt: 'Envelheci a pesquisa do Banco Central para 21 dias; o limite é 14. Quem percebe é a checagem de data, que fica fora das sete etapas.', en: 'I aged the central bank survey to 21 days; the limit is 14. The date check notices, and it sits outside the seven stages.' },
  },
]

function Faults() {
  const { p, n, lang } = useFig()
  const [choice, setChoice] = useState(1)
  const fault = faults[choice]
  const stop = fault.at < 0 ? 7 : fault.at
  const result = choice ? p07.rq2[choice - 1] : null
  return (
    <Split
      side={
        <>
          <Choice label={p('Escolher o que quebrar', 'Choose what to break')} options={faults.map((f) => f.name[lang])} value={choice} onChange={setChoice} />
          <Reading>{fault.text[lang]}</Reading>
        </>
      }
    >
      <ol className="p7-flow">
        {boxes.map((box, i) => (
          // The key changes with the choice, so the run goes through the stages again.
          <li
            key={`${choice}-${box.en}`}
            className={`${i === 7 ? 'p7-apart ' : ''}${i === fault.at ? 'p7-hit' : i < stop ? 'p7-pass' : ''}`}
            style={{ animationDelay: `${i * 110}ms`, ...(i === fault.at ? { background: tone('sel'), color: 'var(--s-on-sel)' } : null) }}
          >
            {box[lang]}
          </li>
        ))}
      </ol>
      <p className="s-foot">{p('As sete etapas do pipeline e, à parte, a checagem que confere a data da pesquisa do Banco Central.', 'The seven pipeline stages and, apart, the check on the date of the central bank survey.')}</p>
      <dl className="p7-times">
        <div>
          <dt>{p('Percebeu em', 'Noticed in')}</dt>
          <dd>{result ? `${n(result.detection_median_s, 1)} s` : '–'}</dd>
        </div>
        <div>
          <dt>{p('Voltou ao normal em', 'Back to normal in')}</dt>
          <dd>{result ? `${n(result.recovery_median_s, 1)} s` : '–'}</dd>
        </div>
        <div>
          <dt>{p('Percebeu em quantas', 'Noticed how often')}</dt>
          <dd>{result ? p(`${result.n_detected} de ${result.n_valid}`, `${result.n_detected} of ${result.n_valid}`) : '–'}</dd>
        </div>
      </dl>
    </Split>
  )
}

/** Clopper-Pearson lower bound when every one of n runs succeeds. */
const floor = (n: number) => 0.025 ** (1 / n) * 100

const floorTips = [
  { runs: 10, side: 'l' as const },
  { runs: 15, side: 'c' as const },
  { runs: 25, side: 'c' as const },
  { runs: 30, side: 'c' as const },
  { runs: 60, side: 'r' as const },
]

function Floor() {
  const { p, n } = useFig()
  const X = (v: number) => (v / 60) * 100
  const Y = (v: number) => 100 - v
  const pts = Array.from({ length: 60 }, (_, i): [number, number] => [X(i + 1), Y(floor(i + 1))])
  return (
    <Plot h={230} pad={[8, 10, 30, 46]} interactive label={p('Garantia mínima conforme o número de execuções sem erro: 48% com 5, 69% com 10 e 94% com 60.', 'Guaranteed minimum by number of runs without error: 48% with 5, 69% with 10 and 94% with 60.')}>
      {[0, 25, 50, 75, 100].map((v) => (
        <div key={v}>
          <HLine y={Y(v)} strong={v === 0} />
          <Text x="-10px" y={Y(v)} at="r" soft>{v}%</Text>
        </div>
      ))}
      <Lines>
        <Line pts={pts} c="mark" />
      </Lines>
      {[15, 25, 30, 60].map((runs) => (
        <Dot key={runs} x={X(runs)} y={Y(floor(runs))} c="mark" d={8} />
      ))}
      {[
        [5, p('5 falhas de cada tipo:', '5 faults of each kind:')] as const,
        [10, p('10 reconstruções:', '10 rebuilds:')] as const,
      ].map(([runs, text]) => (
        <div key={runs}>
          <Dot x={X(runs)} y={Y(floor(runs))} c="sel" d={13} />
          <Text x={X(runs)} y={Y(floor(runs))} at="l" strong size={14} style={{ paddingLeft: 14, marginTop: 10 }}>
            {text} {n(floor(runs))}%
          </Text>
        </div>
      ))}
      <Text x={100} y={Y(floor(60))} at="r" v="t" soft style={{ marginTop: 10 }}>{p('60 acertos:', '60 successes:')} {n(floor(60))}%</Text>
      {[1, 10, 20, 30, 40, 50, 60].map((v, i) => <Text key={v} x={X(v)} y={below(9)} v="t" soft extra={i % 2 === 0 && i > 0 && i < 6}>{v}</Text>)}
      {floorTips.map(({ runs, side }) => {
        const w = 8
        const x = runs === 60 ? 100 - w : X(runs) - w / 2
        return (
          <Tip
            key={runs}
            x={x}
            w={w}
            side={side}
            lines={[
              p(`n = ${n(runs)} execuções sem erro`, `n = ${n(runs)} runs without error`),
              p(`Piso de 95% bilateral (Clopper-Pearson): ${n(floor(runs), 1)}%`, `95% two-sided Clopper-Pearson bound: ${n(floor(runs), 1)}%`),
            ]}
          />
        )
      })}
    </Plot>
  )
}

const figures: FigDef[] = [
  {
    title: { pt: 'Impressão digital de cada execução', en: 'Fingerprint of each run' },
    sub: { pt: 'Amostra sintética: o desenho vem do código do resultado; embaixo, a duração', en: 'Synthetic sample: the pattern comes from the result code; below it, the duration' },
    Body: Fingerprints,
    code: SUMMARY,
    table: ({ p, n }) => ({
      head: [p('Execução', 'Run'), p('Duração', 'Duration'), p('Código do resultado', 'Code of the result')],
      rows: p07.rq1.trials.map((trial, i) => [String(i + 1), `${n(trial.rebuild_seconds, 1)} s`, p07.rq1.artifact_fingerprint.slice(0, 12)]),
    }),
  },
  {
    title: { pt: 'Quanto tempo leva cada etapa', en: 'How long each stage takes' },
    sub: { pt: 'Amostra sintética: valor do meio em 10 execuções, em segundos', en: 'Synthetic sample: middle value of 10 runs, in seconds' },
    Body: Stages,
    code: SUMMARY,
    table: ({ p, n, lang }) => ({
      head: [p('Etapa', 'Stage'), p('Valor do meio', 'Middle value'), p('Mais rápida', 'Fastest'), p('Mais lenta', 'Slowest')],
      rows: p07.rq1.stages.map((stage) => [stageName[stage.stage][lang], `${n(stage.median_s, 2)} s`, `${n(stage.min_s, 2)} s`, `${n(stage.max_s, 2)} s`]),
    }),
  },
  {
    title: { pt: 'Quebre alguma coisa', en: 'Break something' },
    sub: { pt: 'Falhas simuladas uma a uma; em vermelho, a checagem que percebeu', en: 'Simulated faults tested one by one; in red, the check that noticed it' },
    Body: Faults,
    wide: true,
    split: true,
    code: HARNESS,
    table: ({ p, n, lang }) => ({
      head: [p('Falha', 'Fault'), p('Percebida', 'Noticed'), p('Tempo para perceber', 'Time to notice'), p('Do mais rápido ao mais lento', 'Fastest to slowest'), p('Tempo para voltar', 'Time to recover')],
      rows: p07.rq2.map((row, i) => [
        faults[i + 1].name[lang],
        `${row.n_detected}/${row.n_valid}`,
        `${n(row.detection_median_s, 2)} s`,
        `${n(row.detection_min_s, 2)}–${n(row.detection_max_s, 2)} s`,
        `${n(row.recovery_median_s, 2)} s`,
      ]),
    }),
  },
  {
    title: { pt: 'Taxa de acerto que dá para afirmar', en: 'Success rate the tests can support' },
    sub: { pt: 'Se todas as execuções deram certo, com 95% de confiança bilateral (Clopper-Pearson). Toque, passe o mouse ou use Tab para ver valores-chave', en: 'If every run succeeded, with 95% two-sided confidence (Clopper-Pearson). Tap, hover or press Tab to inspect key sample sizes' },
    note: { pt: 'Eixo de baixo: número de execuções sem erro.', en: 'Bottom axis: number of runs without error.' },
    Body: Floor,
    code: 'projects/07-pipeline-reliability/src/reliability/stats.py',
    table: ({ p, n }) => ({
      head: [p('Execuções sem erro', 'Runs without error'), p('Acerto mínimo', 'Minimum success')],
      rows: [5, 10, 20, 36, 60, 72].map((runs) => [n(runs), `${n(floor(runs), 1)}%`]),
    }),
  },
]

const pt: Story = {
  question: 'Dá para confiar que o pipeline funciona em outra máquina?',
  answer:
    'Nos testes que fiz, sim. Ele chegou ao mesmo resultado em 10 máquinas vazias e percebeu as 15 falhas que provoquei. São poucos testes, com uma amostra sintética, e só três tipos de falha.',
  data: '25 execuções no GitHub Actions',
  tools: 'GitHub Actions, dbt, PostgreSQL, Docker. Terraform validado com simulação, sem deploy',
  context: [
    'Todo projeto deste site termina dizendo como refazer o resultado. Só que uma verificação passar uma vez não garante que passe de novo, nem em outra máquina. Eu afirmava isso sem ter medido.',
    'Separei em duas perguntas. A primeira: partindo do zero, o resultado é sempre o mesmo? A segunda: se algo quebrar no caminho, ele percebe ou segue em frente com dado errado? Escrevi o protocolo, o número de execuções e as falhas antes de rodar.',
  ],
  steps: [
    {
      question: 'Ele chega sempre ao mesmo resultado?',
      text: [
        'Pipeline é a sequência de programas que leva o dado bruto até os números do site. Rodei a verificação dele do zero, com uma amostra sintética, em 10 máquinas vazias do GitHub.',
        'No fim, ele resume as tabelas criadas e os arquivos do site em um código, como uma impressão digital. Se um único valor mudasse, o código mudaria. O tempo foi de 27 a 44 segundos; o código, idêntico nas dez.',
      ],
      found: 'O resultado se repete: dez execuções, um único código.',
      how: [
        'Fixei uma versão exata do código, para que todas as execuções partissem do mesmo ponto.',
        'Pedi ao GitHub 10 máquinas novas, com o cache desligado. Nada de uma execução sobra para a próxima.',
        'Em cada uma, criei um PostgreSQL vazio, carreguei a amostra sintética e montei todas as tabelas.',
        'Ordenei tabelas, colunas e linhas e passei tudo por um SHA-256, junto com os arquivos de dados do site.',
        'Comparei os 10 códigos. Todos começam com `9ee0c0353787`.',
      ],
      notes: [
        { title: 'Por que ordenar antes', text: 'O banco pode devolver as mesmas linhas em ordem diferente. Sem ordenar, dois resultados iguais teriam códigos diferentes, e eu acharia um problema que não existe.' },
        { title: 'Por que o tempo varia', text: 'Cada execução cai em uma máquina diferente. Quatro passaram de 41 segundos e seis ficaram perto de 30. Isso muda a espera, não o resultado.' },
        { title: 'O que a amostra sintética limita', text: 'Ela é pequena e inventada, porque os dados da Olist não podem ser redistribuídos. O teste mede se o processo se repete, não quanto ele demora com 99 mil pedidos.' },
        { title: 'O que os arquivos do site são aqui', text: 'Eles já estão guardados no repositório e entram no código para acusar qualquer alteração. Não são recalculados nesse teste.' },
      ],
      code: 'fingerprint',
    },
    {
      question: 'O que ele confere em cada execução?',
      text: [
        'São sete etapas em sequência. Ele instala as dependências, confere o código, cria as tabelas em um PostgreSQL novo, testa cada uma, faz um backup e restaura esse backup para ver se funciona.',
        'Criar e testar as tabelas é a parte mais demorada, com 13 segundos. Junto com os testes em Python, passa de 70% do tempo.',
      ],
      found: 'Cinco das sete etapas existem para conferir. Mas nenhuma delas prova, sozinha, que percebe um erro.',
      how: [
        'Cada etapa é um comando separado, cronometrado por um relógio que não sofre ajuste de hora no meio.',
        'Se uma falha, as seguintes não rodam. Assim o registro diz exatamente onde parou.',
        'Repeti em 10 máquinas e fiquei com o valor do meio de cada etapa.',
        'Criar e testar as tabelas leva 12,9 s, e os testes em Python, 9,6 s. Somados, 22,4 de 31,9 segundos, ou 70%.',
      ],
      notes: [
        { title: 'Por que o valor do meio', text: 'Uma máquina lenta puxaria a média para cima. O valor do meio mostra o caso comum.' },
        { title: 'Por que testar o backup', text: 'Só restaurando dá para saber se ele serve. A etapa restaura em um banco separado e compara com o original.' },
        { title: 'Por que a soma não bate com 31', text: 'O valor do meio de cada etapa pode vir de execuções diferentes. Somados, dão 31,9; o tempo total do meio é 31,1.' },
        { title: 'Onde eu mexeria para acelerar', text: 'Na criação das tabelas, que leva cerca de 40% do tempo. Conferir o estilo leva um décimo de segundo; otimizar isso não mudaria nada.' },
      ],
      code: 'stages',
    },
    {
      question: 'Ele percebe quando algo dá errado?',
      text: [
        'Dez acertos não mostram se ele percebe um problema. Então quebrei três coisas de propósito, cinco vezes cada uma, e medi se ele percebia e quanto levava para voltar ao normal.',
        'Percebeu nas 15 vezes. Duas falhas aparecem em menos de meio segundo. A nota inválida demora 12, porque só os testes das tabelas conseguem ver que o valor não faz sentido.',
      ],
      found: 'As 15 falhas foram percebidas, e o sistema voltou ao normal nas 15. Outros tipos de falha eu não testei.',
      how: [
        '**Backup:** cortei o arquivo pela metade e tentei restaurar. Só a assinatura diferente da original já basta para acusar.',
        '**Nota:** troquei a primeira avaliação da amostra por 9 e rodei a criação das tabelas. O teste de faixa de valores reprova.',
        '**Data:** mudei a data da pesquisa do Banco Central para 21 dias atrás. A checagem compara com o limite de 14 dias e avisa.',
        'Em cada caso, medi do momento da falha até o aviso, e depois do conserto até tudo passar de novo.',
      ],
      notes: [
        { title: 'Por que essas três', text: 'Cada uma testa uma proteção diferente: a integridade de um arquivo, o conteúdo de uma coluna e a idade do dado.' },
        { title: 'O que é voltar ao normal', text: 'Desfazer a falha, rodar de novo e conferir que tudo passou. Só depois disso o cronômetro para.' },
        { title: 'Por que a nota demora mais', text: 'Tudo entra no banco como texto, então um 9 é aceito na chegada. Ele só é barrado quando a tabela é montada e testada.' },
        { title: 'O que saiu errado', text: 'Na primeira rodada, cinco testes foram inválidos por um erro de permissão do Docker. Corrigi e refiz as 25 execuções do zero.' },
      ],
      code: 'badScore',
    },
    {
      question: 'Dez acertos em dez garantem alguma coisa?',
      text: [
        'Garantem menos do que parece. Se o pipeline falhasse uma vez a cada cinco, ainda haveria cerca de 11% de chance de ver dez acertos seguidos.',
        'A curva mostra a taxa mínima de acerto que cada quantidade de testes sustenta. Com 10 acertos em 10, posso afirmar ao menos 69%. Com 5 em 5, só 48%.',
      ],
      found: 'Dez em dez sustenta “acerta ao menos 69% das vezes”, não “acerta sempre”.',
      how: [
        'Suponha que o pipeline acerte 80% das vezes. A chance de acertar 10 seguidas é 0,8 multiplicado por ele mesmo 10 vezes: 0,107, ou 11%.',
        'Fiz a conta ao contrário: qual é a menor taxa que ainda explicaria 10 acertos com chance de 2,5%?',
        'Quando tudo dá certo, a resposta é 0,025 elevado a 1/n. Para n = 10, 0,6915. Para n = 5, 0,4782.',
        'Para afirmar 90%, eu precisaria de 36 execuções sem erro. Para 95%, de 72.',
      ],
      notes: [
        { title: 'O nome da conta', text: 'É o intervalo exato de Clopper-Pearson, usado quando há poucos testes. Os 2,5% são metade dos 5% de erro aceitos, um lado para cada ponta.' },
        { title: 'Por que não rodei mais', text: 'Fixei 10 e 5 antes de começar, para limitar o custo de execução. Aumentar depois de ver o resultado mudaria as regras no meio do jogo.' },
        { title: 'E as execuções do dia a dia', text: 'O CI roda a cada mudança no repositório, mas não com este protocolo. Essas execuções não entram na conta.' },
        { title: 'O que mais testes não resolvem', text: 'Rodar mil vezes diria que ele é estável com a mesma amostra. Não diria nada sobre um tipo de falha que nunca testei.' },
      ],
      code: 'interval',
    },
  ],
  conclusion:
    'O pipeline se refaz do zero com o mesmo resultado e percebeu os três tipos de falha que testei. Uma mudança reprovada nas checagens não entra; um erro que elas não cobrem ainda pode passar.',
  would: [
    'Manter as checagens obrigatórias antes de qualquer mudança entrar. Já é assim neste repositório.',
    'O próximo teste seria uma falha mais discreta, como um valor errado mas possível, que passa por todos os limites.',
  ],
  change: 'Um único código diferente em uma nova execução da mesma versão. Ou uma falha real que passasse pelas checagens sem ninguém perceber.',
  limits: [
    'Os dados são uma amostra sintética. O estudo mede o processo, não o desempenho com os 99 mil pedidos reais.',
    'São poucas execuções, só três tipos de falha e um único repositório.',
    'As falhas foram simuladas e o conserto era automático. Um incidente real pode ser mais difícil de perceber e de corrigir.',
    'A primeira rodada teve cinco testes inválidos, por um erro de permissão do Docker que corrigi. Refiz as 25 execuções do zero.',
    'O módulo Terraform foi validado com simulação. Nunca foi aplicado em uma conta da AWS.',
  ],
  path: [
    { table: 'study-reliability.yml', size: '25 execuções', why: 'Dez reconstruções e cinco repetições de cada falha, em máquinas separadas. Etapas da mesma execução não contam como testes independentes.' },
    { table: 'harness.py', size: '7 etapas', why: 'Mede o tempo com relógio próprio e grava o resultado de cada execução, inclusive das que falham.' },
    { table: 'analyze_trials.py', size: '25 registros', why: 'Recalcula o resumo a partir dos registros brutos. O CI repete essa conta e reprova se der diferente.' },
  ],
}

const en: Story = {
  question: 'Can I trust the pipeline to work on another machine?',
  answer:
    'In the tests I ran, yes. It reached the same result on 10 empty machines and noticed all 15 faults I caused. These are few tests, on a synthetic sample, with only three kinds of fault.',
  data: '25 runs on GitHub Actions',
  tools: 'GitHub Actions, dbt, PostgreSQL, Docker. Terraform validated with mocks, never deployed',
  context: [
    'Every project on this site ends by saying how to redo the result. But a check passing once does not mean it passes again, or on another machine. I was claiming that without having measured it.',
    'I split it into two questions. First: starting from nothing, is the result always the same? Second: if something breaks along the way, does it notice, or carry on with wrong data? I wrote the protocol, the number of runs and the faults before running anything.',
  ],
  steps: [
    {
      question: 'Does it always reach the same result?',
      text: [
        'A pipeline is the sequence of programs that takes raw data to the numbers on the site. I ran its verification from scratch, on a synthetic sample, on 10 empty GitHub machines.',
        'At the end, it sums up the tables it built and the site files in one code, like a fingerprint. If a single value changed, the code would change. The time went from 27 to 44 seconds; the code was identical in all ten.',
      ],
      found: 'The result repeats: ten runs, one single code.',
      how: [
        'I pinned one exact version of the code, so every run started from the same point.',
        'I asked GitHub for 10 new machines with caching off. Nothing from one run is left for the next.',
        'On each one, I created an empty PostgreSQL, loaded the synthetic sample and built every table.',
        'I sorted tables, columns and rows and passed everything through a SHA-256, together with the site data files.',
        'I compared the 10 codes. They all start with `9ee0c0353787`.',
      ],
      notes: [
        { title: 'Why sort first', text: 'The database may return the same rows in a different order. Without sorting, two equal results would get different codes, and I would see a problem that does not exist.' },
        { title: 'Why the time varies', text: 'Each run lands on a different machine. Four took over 41 seconds and six stayed near 30. That changes the wait, not the result.' },
        { title: 'What the synthetic sample limits', text: 'It is small and invented, because the Olist data cannot be redistributed. The test measures whether the process repeats, not how long it takes with 99 thousand orders.' },
        { title: 'What the site files are here', text: 'They are already stored in the repository and enter the code to flag any change. This test does not recompute them.' },
      ],
      code: 'fingerprint',
    },
    {
      question: 'What does it check on each run?',
      text: [
        'There are seven stages in a row. It installs the dependencies, checks the code, builds the tables in a new PostgreSQL, tests each one, makes a backup and restores that backup to see if it works.',
        'Building and testing the tables takes the longest, 13 seconds. Together with the Python tests, it is over 70% of the time.',
      ],
      found: 'Five of the seven stages exist to check things. But none of them proves, on its own, that it notices an error.',
      how: [
        'Each stage is a separate command, timed by a clock that is not affected by changes to the system time.',
        'If one fails, the next ones do not run, so the log says exactly where it stopped.',
        'I repeated it on 10 machines and kept the middle value of each stage.',
        'Building and testing the tables takes 12.9 s and the Python tests 9.6 s. Together, 22.4 of 31.9 seconds, or 70%.',
      ],
      notes: [
        { title: 'Why the middle value', text: 'One slow machine would pull the average up. The middle value shows the usual case.' },
        { title: 'Why test the backup', text: 'Only restoring it tells whether it works. The stage restores into a separate database and compares with the original.' },
        { title: 'Why the sum is not 31', text: 'The middle value of each stage may come from different runs. Added up they give 31.9; the middle total time is 31.1.' },
        { title: 'Where I would work to speed it up', text: 'On building the tables, which takes about 40% of the time. Checking style takes a tenth of a second; improving that would change nothing.' },
      ],
      code: 'stages',
    },
    {
      question: 'Does it notice when something goes wrong?',
      text: [
        'Ten successes do not show whether it notices a problem. So I broke three things on purpose, five times each, and measured whether it noticed and how long it took to get back to normal.',
        'It noticed all 15 times. Two faults show up in under half a second. The invalid score takes 12, because only the table tests can see that the value makes no sense.',
      ],
      found: 'All 15 faults were noticed, and the system got back to normal all 15 times. I did not test other kinds of fault.',
      how: [
        '**Backup:** I cut the file in half and tried to restore it. A signature different from the original is enough to raise the alarm.',
        '**Score:** I replaced the first review in the sample with a 9 and built the tables. The value-range test fails.',
        '**Date:** I moved the central bank survey to 21 days ago. The check compares it with the 14-day limit and warns.',
        'In each case, I timed from the fault to the warning, and then from the fix until everything passed again.',
      ],
      notes: [
        { title: 'Why these three', text: 'Each one tests a different protection: the integrity of a file, the content of a column and the age of the data.' },
        { title: 'What back to normal means', text: 'Undo the fault, run again and confirm that everything passed. Only then does the clock stop.' },
        { title: 'Why the score takes longer', text: 'Everything enters the database as text, so a 9 is accepted on arrival. It is only stopped when the table is built and tested.' },
        { title: 'What went wrong', text: 'In the first round, five tests were invalid because of a Docker permission error. I fixed it and redid all 25 runs from scratch.' },
      ],
      code: 'badScore',
    },
    {
      question: 'Does ten out of ten guarantee anything?',
      text: [
        'Less than it seems. If the pipeline failed one time in five, there would still be about an 11% chance of seeing ten successes in a row.',
        'The curve shows the minimum success rate that each number of tests supports. With 10 out of 10, I can claim at least 69%. With 5 out of 5, only 48%.',
      ],
      found: 'Ten out of ten supports “works at least 69% of the time”, not “always works”.',
      how: [
        'Suppose the pipeline works 80% of the time. The chance of 10 successes in a row is 0.8 multiplied by itself 10 times: 0.107, or 11%.',
        'I turned the question around: what is the lowest rate that would still produce 10 successes with a 2.5% chance?',
        'When everything succeeds, the answer is 0.025 to the power of 1/n. For n = 10, 0.6915. For n = 5, 0.4782.',
        'To claim 90%, I would need 36 runs without error. For 95%, 72.',
      ],
      notes: [
        { title: 'The name of the method', text: 'It is the exact Clopper-Pearson interval, used when tests are few. The 2.5% is half of the 5% error accepted, one side for each end.' },
        { title: 'Why I did not run more', text: 'I fixed 10 and 5 before starting, to limit the cost. Adding runs after seeing the result would change the rules midway.' },
        { title: 'And the everyday runs', text: 'CI runs on every change to the repository, but not under this protocol. Those runs are not counted.' },
        { title: 'What more tests would not solve', text: 'A thousand runs would say it is stable on the same sample. They would say nothing about a kind of fault I never tested.' },
      ],
      code: 'interval',
    },
  ],
  conclusion:
    'The pipeline rebuilds from scratch with the same result and noticed the three kinds of fault I tested. A change that fails the checks does not get in; an error they do not cover still can.',
  would: [
    'Keep the checks mandatory before any change gets in. This repository already works that way.',
    'The next test would be a quieter fault, such as a wrong but possible value that stays within every limit.',
  ],
  change: 'One different code in a new run of the same version. Or a real fault getting through the checks without anyone noticing.',
  limits: [
    'The data are a synthetic sample. The study measures the process, not its performance with the 99 thousand real orders.',
    'There are few runs, only three kinds of fault and a single repository.',
    'The faults were simulated and the fix was scripted. A real incident may be harder to notice and repair.',
    'The first round had five invalid tests, caused by a Docker permission error that I fixed. I redid all 25 runs from scratch.',
    'The Terraform module was validated with mocks. It was never applied to an AWS account.',
  ],
  path: [
    { table: 'study-reliability.yml', size: '25 runs', why: 'Ten rebuilds and five repeats of each fault, on separate machines. Stages of one run do not count as independent tests.' },
    { table: 'harness.py', size: '7 stages', why: 'Times each stage with its own clock and records the result of every run, including the failed ones.' },
    { table: 'analyze_trials.py', size: '25 records', why: 'Recomputes the summary from the raw records. CI repeats it and fails if the result differs.' },
  ],
}

export const story: StoryModule['story'] = { pt, en }
export { figures }
export const dataFile = 'web/src/data/p07.json'
export const links: StoryModule['links'] = [
  { label: { pt: 'Workflow', en: 'Workflow' }, path: '.github/workflows/study-reliability.yml' },
  { label: { pt: 'Análise', en: 'Analysis' }, path: SUMMARY },
  { label: { pt: 'Decisão', en: 'Decision' }, path: 'docs/decisions/0016-pipeline-reliability-study.md' },
  { label: { pt: 'Registros', en: 'Records' }, path: 'projects/07-pipeline-reliability/reports/reliability_trials.csv' },
]
