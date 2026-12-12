-- Fails if the fiscal year derived from ORDEM_EXERC and the file year disagrees with the year of
-- the period end the file reports, i.e. the year logic is wrong for some rows.
select statement, cd_cvm, statement_scope, source_year, exercise_order, period_end
from {{ ref('stg_cvm_statement_lines') }}
where extract(year from period_end) <> fiscal_year
