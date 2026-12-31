# Documentation

The documentation here is part of the deliverable, not overhead. A number whose
definition is not written down is a number two people will compute two different
ways and both be confident about.

| Document | Answers the question |
|---|---|
| [Architecture](architecture.md) | How the pieces fit together, and why they are separated this way |
| [Metrics](metrics.md) | What every number in the report actually means — and what it does not mean |
| [Data dictionary](data-dictionary.md) | Every table and column, with its grain and its caveats |
| [Decisions](decisions/README.md) | Why the code looks the way it does — one record per decision |
| [Visual direction & prototypes](visual-direction-prototypes.md) | Historical: the visual direction before [decision 0021](decisions/0021-projects-as-reasoning.md). The current one is in [DESIGN.md](../DESIGN.md) |
| [CI fixture](ci-fixture.md) | What the synthetic dbt CI fixture covers, what it leaves out, and how to run it locally |
| [Acknowledgements](acknowledgements.md) | Dataset provenance, licences (CC BY-NC-SA 4.0 and ODbL 1.0), and attribution |
| [Research audit (2026-12)](research/2026-12-critical-review.md) | Critical review of `docs/research/`, shipped vs open items, and next in-repo priorities |
| [Market and trend research (2026-12)](research/2026-12-market-trends.md) | What junior infrastructure, cloud and DevOps roles in Brazil ask for, and the evidence behind choosing Project 07 |
| [Refresh failure runbook](runbooks/refresh-failure.md) | How to triage weekly Focus and CVM GitHub Actions refresh failures and freshness SLO breaches |

## Where to start

- **Reviewing the analysis?** Start with the [published React site](https://AndersonTavares0.github.io/applied-data-science/) (source in [`web/`](../web/)), then [Metrics](metrics.md) when a number needs pinning down.
- **Reviewing the engineering?** Read [Architecture](architecture.md), then [Decisions](decisions/README.md).
- **Trying to reproduce a figure?** [Run it](../README.md#run-it) has the commands; the [data dictionary](data-dictionary.md) says which table the figure came from.
- **Wondering why something is done a strange way?** It is probably in [Decisions](decisions/README.md), including the cases where the strange way is the right one.

## Conventions

- Documents here describe **what is true now**. When a decision changes, the record of the old one stays and a new one is added — history is not edited.
- Every claim about the data in these documents was measured against the database, not recalled. Where a number appears, the query that produced it is reproducible from the models.
- Limitations live next to the thing they limit, and are repeated in the project README. They are deliberately not tucked away in an appendix.
