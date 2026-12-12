-- The sector exclusion list fixed in decision 0011, written once.
--
-- Strings are the exact `SETOR_ATIV` values in the CVM registry (cad_cia_aberta.csv), checked
-- against the registry on 2026-12-11. Financial intermediaries have financial expenses that are
-- not comparable with an operating company's. Holding companies are every registry sector that
-- starts with 'Emp. Adm. Part' (plain 'Emp. Adm. Participações' and the 'Emp. Adm. Part. - <sector>'
-- variants): the decision names the plain string, but the variants are the same kind of company
-- and leaving them in would put holdings back into the population. The singular test
-- `assert_cvm_excluded_sectors_exist` fails if a string here stops matching the registry.

{% macro cvm_financial_sectors() %}
    {{ return([
        'Bancos',
        'Arrendamento Mercantil',
        'Bolsas de Valores/Mercadorias e Futuros',
        'Crédito Imobiliário',
        'Factoring',
        'Intermediação Financeira',
        'Seguradoras e Corretoras',
        'Securitização de Recebíveis',
    ]) }}
{% endmacro %}


{% macro cvm_holding_sector_prefix() %}Emp. Adm. Part{% endmacro %}


{% macro cvm_is_financial_or_holding(column) %}
    case
        when {{ column }} is null then null
        when {{ column }} in (
            {%- for sector in cvm_financial_sectors() %}'{{ sector }}'{{ ',' if not loop.last }}{% endfor -%}
        ) then true
        when {{ column }} like '{{ cvm_holding_sector_prefix() }}%' then true
        else false
    end
{% endmacro %}
