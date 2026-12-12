-- One row per CVM company code. The registry repeats a company once per market it trades in
-- (TP_MERC), which is dropped here; the repeats agree on every other column kept.
select distinct
    {{ safe_integer('cd_cvm') }}                          as cd_cvm,
    trim(cnpj_cia)                                         as cnpj,
    denom_social                                           as company_name,
    nullif(trim(setor_ativ), '')                           as sector,
    trim(sit)                                              as registration_status,
    trim(categ_reg)                                        as registry_category,
    trim(controle_acionario)                               as control_type
from {{ source('cvm_raw', 'cvm_cad') }}
