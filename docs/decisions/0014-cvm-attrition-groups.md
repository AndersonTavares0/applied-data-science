# 0014. Assign CVM attrition using baseline leverage cutpoints

**Status:** Accepted  
**Date:** 2026-12-17

## Context

The Project 06 attrition table described leverage groups only among companies
retained in the two-year coverage panel. That made the group-level rows add up
to the retained sample, while the documentation implied that companies leaving
the panel still had a group. Excluding dropouts from those rows obscured whether
attrition differed across baseline leverage groups.

## Decision

- Calculate the low/middle/high leverage cutpoints on the 235-company tested
  panel, preserving the original tested groups.
- Apply those same 2020 cutpoints to every company with a defined baseline
  leverage, including companies who later lack a filing or defined coverage.
- Keep companies without defined baseline leverage in an explicit
  `no_baseline_leverage` group. Do not infer a leverage group for them.
- Report attrition at all four stages: companies with any filing, present in
  both years, coverage defined in both, and retained in the tested panel.
- Treat this as a descriptive breakdown only. It does not repair survivorship
  bias, change the tested panel, or identify a causal leverage effect.

The committed company-level attrition artefact (`reports/cvm_leverage.json`)
was regenerated from the tested mart input and its `attrition.by_group` is
exported to `web/src/data/p06.json` and rendered in the site table. Offline tests
cover the classification and arithmetic on synthetic data and the export contract.

## Consequences

The existing headline estimate and tested groups do not change. The attrition
table now classifies observed dropouts against the fixed panel cutpoints and
makes companies with no baseline leverage visible. A missing filing and an
undefined coverage ratio remain distinct exclusion stages.
