-- One row per line of a DFP statement, typed and scaled. The source repeats some lines, so
-- there is no key here; the mart resolves duplicates and restatements.
with unioned as (
    select 'BPA' as statement, * from {{ source('cvm_raw', 'cvm_bpa') }}
    union all
    select 'BPP' as statement, * from {{ source('cvm_raw', 'cvm_bpp') }}
    union all
    select 'DRE' as statement, * from {{ source('cvm_raw', 'cvm_dre') }}
),

typed as (
    select
        statement,
        {{ safe_integer('cd_cvm') }}                                   as cd_cvm,
        trim(cnpj_cia)                                                  as cnpj,
        denom_cia                                                       as company_name,
        case
            when position('_con_' in source_file) > 0 then 'con'
            when position('_ind_' in source_file) > 0 then 'ind'
        end                                                             as statement_scope,
        {{ safe_integer('source_year') }}                               as source_year,
        source_file,
        cast({{ safe_timestamp('dt_refer') }} as date)                  as reference_date,
        {{ safe_integer('versao') }}                                    as versao,
        -- 'ÚLTIMO' / 'PENÚLTIMO' carry accents; match on the part that does not.
        case
            when upper(trim(ordem_exerc)) like 'P%' then 'PENULTIMO'
            when upper(trim(ordem_exerc)) like '%LTIMO' then 'ULTIMO'
        end                                                             as exercise_order,
        cast({{ safe_timestamp('dt_fim_exerc') }} as date)              as period_end,
        upper(trim(escala_moeda))                                       as currency_scale,
        trim(cd_conta)                                                  as account_code,
        ds_conta                                                        as account_name,
        {{ safe_numeric('vl_conta', 30, 4) }}                           as reported_value
    from unioned
)

select
    *,
    -- The file of year Y carries fiscal Y (ULTIMO) and Y-1 (PENULTIMO).
    case exercise_order when 'ULTIMO' then source_year when 'PENULTIMO' then source_year - 1 end
                                                                        as fiscal_year,
    exercise_order = 'ULTIMO'                                           as is_own_year,
    -- MIL means thousands. An unknown scale gives NULL, and a test fails on it.
    reported_value * case currency_scale when 'MIL' then 1000 when 'UNIDADE' then 1 end
                                                                        as amount
from typed
