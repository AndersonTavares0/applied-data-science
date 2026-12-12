-- Fails if interest coverage is computed when financial expenses are zero, positive-as-income or
-- missing (decision 0011), or is missing when it could be computed.
select company_year_key, financial_expenses, ebit, interest_coverage
from {{ ref('fct_company_year') }}
where (interest_coverage is not null and (financial_expenses is null or financial_expenses <= 0))
   or (interest_coverage is null and financial_expenses > 0 and ebit is not null)
