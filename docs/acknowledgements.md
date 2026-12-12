# Acknowledgements

## Data

This project uses the **Brazilian E-Commerce Public Dataset by Olist**, published
by [Olist](https://olist.com/) on Kaggle:

- Original source: <https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce>
- Mirror used by this repository (anonymous, revision-pinned):
  <https://huggingface.co/datasets/bulutttt/olist-raw-data>
- Pinned revision: `5acf1f37d7197d4979e714721a1ec13a7c3da728`

The dataset contains ~100,000 orders placed on the Olist Store marketplace in
Brazil between 2016 and 2018, split across nine related tables.

### License of the data

The dataset is **not** covered by this repository's MIT license. It is published
for **non-commercial and academic use** (the Kaggle listing states
**CC BY-NC-SA 4.0** — verify and comply with the terms currently published on the
Kaggle page before reusing it).

In practice, this means:

- Always credit Olist (done here).
- Do **not** present derived work as commercial or production-ready.
- Do **not** redistribute the dataset inside this repository — the download
  script fetches it from its original home instead.

### Banco Central do Brasil

Used by Project 05 (Focus expectations and SGS series). Source:
<https://dadosabertos.bcb.gov.br/>. Licence: Open Data Commons Open Database License
(ODbL 1.0, <https://opendatacommons.org/licenses/odbl/1-0/>). Notice:

> Contains information from Banco Central do Brasil (Expectativas de Mercado, SGS),
> made available under the ODbL.

The data are downloaded on demand and not redistributed here. See
[decision 0012](decisions/0012-open-data-licences-and-attribution.md).

### CVM (Comissão de Valores Mobiliários)

Used by Project 06 (DFP financial statements and the company registry). Source:
<https://dados.cvm.gov.br>. Licence: Open Data Commons Open Database License
(ODbL 1.0, <https://opendatacommons.org/licenses/odbl/1-0/>). Notice:

> Contains information from CVM, made available under the ODbL.

The data are downloaded on demand and not redistributed here. See
[decision 0012](decisions/0012-open-data-licences-and-attribution.md).

Not verified: the licences of the IBGE release calendar (used for release dates in
Project 05) and of IBGE SIDRA. Neither is stated here until it has been read.

## Tooling

- [dbt](https://www.getdbt.com/) — data transformation and testing
- [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/) and [Recharts](https://recharts.org/) — the published site
- [Quarto](https://quarto.org/) — the archived source of the original reports
- [uv](https://docs.astral.sh/uv/) — Python environment management
