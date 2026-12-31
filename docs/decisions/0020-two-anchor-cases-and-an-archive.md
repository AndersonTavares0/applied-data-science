# 0020. The portfolio is two anchor cases plus an archive

**Status:** Superseded by [0021](0021-projects-as-reasoning.md)  
**Date:** 2026-12-30  
**Updates:** the site grouping in [0016](0016-pipeline-reliability-study.md) and
[0017](0017-slm-viability-study.md) ("Collection 03"). Their methods and results
do not change.

## The situation

The studies were published as three collections of equal weight: Olist (01 to 04),
Tested Claims (05 and 06) and Reliability & ML (07 and 09). `PRODUCT.md` describes
the main reader as a hiring manager with about two minutes. The design review of the
old home page (a local file, not committed) scored it 29/40. Finding F9 was that three
equal paths diluted the anchor cases. Finding F1 was that the headline described a
capability, not a result.

The groups are also not equal in kind. Studies 01 to 04 follow one problem in one
dataset. Studies 07 and 09 are two modules about checking a system before relying on
it. Studies 05 and 06 use unrelated public datasets. Both ended in no evidence of a
difference, and what they show best is the method.

PR #103 rebuilt the site around two cases and an archive. The README kept the old
names, so the same studies were called "Archive", "Tested claims" and "Collection 02"
in different places. This record states the structure and its names.

## The decision

- **Case 1 · Olist operations:** studies 01 to 04, told as one story.
- **Case 2 · Reliability & ML:** studies 07 and 09, as two independent modules.
- **Archive:** studies 05 and 06. "Tested claims" and "Collection 02" are no longer
  used as names.
- **No combined score.** The cases differ in domain, unit and sample, so their
  verdicts are never merged.
- **The home page and README lead with the two cases**, each with a finding and its
  limit. The archive follows, with its own page and results.
- **Study numbers and addresses do not change.** `/collections/tested-claims` still
  works and leads to `/archive`. The slug `tested-claims` stays in the code.
- **Study 08 (Pix) belongs to no case.** It is a status note until it has results
  that pass the checks in [0015](0015-pix-descriptive-design.md).

## Consequences

- The two null results get less attention. To limit this, the home page, the README
  and the study index still list them with their verdicts. Placing them in the
  archive must not become a way to hide a null result.
- Case 2 is less unified than Case 1. Its two studies share a discipline, not data,
  so the text must keep saying that they are independent.
- Old names remain in addresses, in the code and in historical records such as
  `docs/visual-direction-prototypes.md`. A reader of the code has to know that
  `tested-claims` means the archive.
- A new study needs a decision about where it belongs. A third case would need a new
  record.
- No test has shown that visitors understand the new structure faster. The choice
  rests on a design review, not on visitor data.
