# P03 · Guia de avaliação humana dos temas

A pergunta é qual problema a pessoa descreveu na reclamação. A avaliação
mede a concordância de dois leitores e permite inspecionar as interpretações
dos tópicos. A preparação da amostra, por si só, não valida os rótulos.

## Preparação pelo responsável

Depois de carregar os dados Olist e executar `dbt-build --olist`, rode na raiz
do repositório

```bash
uv run python tasks.py topics-audit
```

O comando usa o mesmo corpus, ajuste de seis tópicos e termos de controle do
relatório. Confere os totais de cada tópico por desfecho com
[`topic_prevalence.csv`](reports/topic_prevalence.csv). Ordena os pedidos pelo
identificador, sorteia sem reposição com a semente `20261230` e embaralha as
duas folhas separadamente. São 16 reclamações em cada uma das 12 combinações
de tópico e entrega no prazo ou atrasada, totalizando 192 casos. Alocar o mesmo
número por combinação permite examinar também as menos frequentes.

Em `data/p03-audit/`, mantenha `key.csv` reservado ao responsável. Ele relaciona
cada código ao tópico e desfecho e guarda uma impressão digital do comentário.
Entregue apenas `coder_a.csv` ao primeiro leitor e apenas `coder_b.csv` ao
segundo, em ambiente local autorizado. Cada leitor recebe também este guia.
As folhas omitem os identificadores originais, a nota, o tópico e o desfecho
do pedido. O próprio relato pode mencionar atraso ou dados pessoais. Mantenha
todos os arquivos fora do Git e de serviços externos. Uma nova execução recusa
sobrescrever a pasta existente.

## Instruções para cada leitor

Abra seu CSV em UTF-8, com separador vírgula e colunas importadas como texto.
Leia cada comentário em português sem consultar a outra pessoa ou o gabarito.
Preencha somente `label`, com um código por linha. Preserve `case_id` e
`comment`. Os exemplos abaixo são fictícios.

| Código | Problema principal | Exemplo |
|---|---|---|
| `atraso` | Entrega realizada depois do prazo ou que demorou demais. | “Chegou uma semana depois do combinado.” |
| `nao_recebido` | Nada do pedido chegou até o momento do relato. | “O prazo passou e não recebi nada.” |
| `faltante` | Parte do pedido ou um componente faltou. | “Vieram duas das três caixas.” |
| `espera` | Rastreamento, espera ou dificuldade com a transportadora, sem afirmar falta total ou parcial. | “O rastreio parou de atualizar.” |
| `qualidade` | Qualidade, condição ou funcionamento do produto. | “A tampa veio rachada.” |
| `troca` | Item incorreto, troca, devolução ou reembolso. | “Pedi azul e mandaram vermelho.” |
| `geral` | Outra queixa identificável, como cobrança ou atendimento. | “Cobraram duas vezes.” |
| `incerto` | Informação insuficiente ou vários problemas sem um assunto predominante. | “Foi uma decepção.” |

Use o problema que explica a insatisfação principal. Se a queixa é de que
nada chegou, use `nao_recebido` mesmo se a pessoa citar o prazo vencido.
Se algo chegou e faltou outra parte, use `faltante`. Para um produto quebrado,
use `qualidade` se o defeito motivou a queixa e `troca` se o problema principal
foi conseguir a devolução. Não deduza o desfecho real de entrega pelo texto.
Use `incerto` em vez de deixar uma linha vazia.

## Comparação após as duas leituras

Preserve as duas folhas preenchidas de forma independente, antes de discutir
divergências. Com os três arquivos na pasta original, rode

```bash
uv run python tasks.py topics-audit --score
```

A comparação funciona sem banco. Ela confere os casos pelo código, verifica
a integridade do texto e rejeita folhas incompletas, duplicatas e códigos fora
da lista. Mostra a fração de rótulos iguais, o kappa de Cohen sem ponderação
e a tabela de cruzamento dos dois leitores. O kappa é indefinido se ambos
usaram um único código idêntico em todos os casos. `incerto` conta como categoria.

A última tabela cruza os códigos em que houve consenso com o tópico e o
desfecho de cada estrato. A coluna `disagree`, quando presente, conserva os
casos em que houve divergência. Examine, por exemplo, quanto do mesmo tópico
mistura falta de parte da compra e não recebimento total. O gabarito contém
as atribuições do modelo, que podem estar erradas. Não há correspondência
direta entre os oito códigos humanos e os seis tópicos.

A concordância descreve esta amostra balanceada. Ela não estima a frequência
dos problemas no corpus nem a acurácia do modelo. Ao documentar a avaliação,
registre a revisão do código, a data, o protocolo, o número de leitores, os
totais por categoria e as divergências. Publique apenas resultados agregados.
