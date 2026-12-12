-- IBGE release calendar for IPCA: the date each reference month was published.
select
    {{ safe_integer('id') }}                                                       as calendar_id,
    make_date(
        {{ safe_integer('ano_referencia_inicio') }},
        {{ safe_integer('mes_referencia_inicio') }},
        1
    )                                                                              as reference_month,
    to_date(nullif(trim(data_divulgacao), ''), 'DD/MM/YYYY')                       as release_date
from {{ source('focus_raw', 'ibge_calendar_9256') }}
