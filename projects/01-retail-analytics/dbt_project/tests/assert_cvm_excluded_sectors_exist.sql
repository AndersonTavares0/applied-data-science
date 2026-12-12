-- Fails if a sector string in `cvm_financial_sectors()` no longer matches the registry (a
-- renamed sector would silently put its companies back in the population), or if no holding
-- sector matches the prefix.
with excluded as (
    {% for sector in cvm_financial_sectors() -%}
    select '{{ sector }}' as sector{{ ' union all' if not loop.last }}
    {% endfor %}
    union all select '{{ cvm_holding_sector_prefix() }}%'
)

select e.sector
from excluded e
where not exists (
    select 1 from {{ ref('stg_cvm_companies') }} c
    where c.sector like e.sector
)
