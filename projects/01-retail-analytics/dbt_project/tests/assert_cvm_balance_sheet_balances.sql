{{ config(severity='error', warn_if='>0', error_if='>5') }}
-- Returns the company-years where assets differ from liabilities plus equity by more than one
-- currency unit. Fiscal 2020 to 2025, both scopes, today: exactly 5 of ~7,000, all of them
-- inconsistencies in the filings themselves, which this project does not repair:
--   19364|2021|ind   Itapebi, liabilities+equity is 330.1m against assets of 699.8m
--   26557|2021|ind   Datora, off by 28 thousand
--   21040|2022|con   Syn, off by 1 thousand (rounding in the source)
--   16527|2021|ind   RGE Sul, off by 1 thousand (rounding in the source)
--   25755|2022|con   Banco Modal, assets carry cents (7,673,331.33 thousand), liabilities do not
-- The known 5 are a warning; a 6th failure turns the build red. Do not raise the threshold to
-- hide a new one: investigate it and add it to this list.
select company_year_key, total_assets, total_liabilities_and_equity
from {{ ref('fct_company_year') }}
where total_assets is not null
  and total_liabilities_and_equity is not null
  and abs(total_assets - total_liabilities_and_equity) > 1
