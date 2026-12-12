-- One row per survey date x target month x baseCalculo. `datareferencia` is 'MM/YYYY'.
select
    trim(data) || '|' || trim(datareferencia) || '|' || trim(basecalculo) as focus_key,
    indicador                                                          as indicator,
    cast({{ safe_timestamp('data') }} as date)                         as survey_date,
    to_date(nullif(trim(datareferencia), ''), 'MM/YYYY')               as target_month,
    {{ safe_integer('basecalculo') }}                                  as base_calculo,
    {{ safe_numeric('media', 12, 4) }}                                 as mean_pct,
    {{ safe_numeric('mediana', 12, 4) }}                               as median_pct,
    {{ safe_numeric('desviopadrao', 12, 4) }}                          as std_dev_pct,
    {{ safe_numeric('minimo', 12, 4) }}                                as min_pct,
    {{ safe_numeric('maximo', 12, 4) }}                                as max_pct,
    {{ safe_integer('numerorespondentes') }}                           as respondents
from {{ source('focus_raw', 'focus_monthly') }}
