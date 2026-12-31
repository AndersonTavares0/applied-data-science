# 0021. Each project is told as a chain of reasoning, with a report behind it

**Status:** Accepted  
**Date:** 2026-12-31  
**Supersedes:** [0020](0020-two-anchor-cases-and-an-archive.md)

## The situation

The site presented two anchor cases and an archive, with pages written as reports:
question, data, method, findings, limitations. The owner, looking at it as a
portfolio, found it generic, hard to follow and full of gaps. Four independent
reviews of the replacement prototype (visual, cold read, fact check, measurement)
agreed on what a reader needs: the question, the way it was answered, the answer and
its limit, without having to know the field.

The reports also hold results, sensitivities and limitations that a page of a few
minutes cannot carry. Cutting them would break the rule that a documented limitation
is never silently dropped.

## The decision

- **One page per project, told as four or five steps.** Each step has a question, what
  was done, a finding in bold and one figure. Reading only questions and findings has
  to tell the project.
- **Two readings of the same steps.** The summary stands on its own. The detailed one
  adds the calculation with its numbers, the reasons, the weak points, the code and a
  table for each figure. `?view=detailed` keeps the choice in the address.
- **The former page becomes the technical report** at `/projects/<slug>/report`, with
  its text and limitations unchanged.
- **The home page is the dbt graph and the list of eight projects.** It leads with
  São Paulo–Rio delays and Pipeline from scratch, one of analysis and one of
  engineering. The grouping into two cases and an archive ends.
- **Old addresses lead to the new pages.** `/archive`, `/method` and `/collections/*`
  are static pages that move on by themselves, because GitHub Pages cannot redirect.
  Project addresses do not change.
- **Null results stay in the list**, with their answer in plain words.

## Consequences

- Each project now has copy in two places. Tests compare the numbers of both with the
  committed JSON, but a change of conclusion has to be written twice, in two languages.
- The narrative of one connected Olist case is weaker. Links between the projects
  replace it.
- The figures are drawn by the site's own small kit instead of Recharts. It is less
  code to download and more code to maintain. The reports still use Recharts.
- Excerpts of code are copied from the repository by `web/scripts/export_snippets.py`,
  and CI fails when the source changes and the excerpt does not.
- The choice rests on reviews and on the owner's judgement. Nobody outside the project
  has tested the pages yet.
