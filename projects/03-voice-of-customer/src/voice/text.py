"""Text preparation for the review analysis.

The corpus is Portuguese and short. Normalisation is deliberately conservative:
it removes markup, links and punctuation and folds accents, so ``nao`` and
``não`` become the same token; stemming without a Portuguese lemmatiser would do
more damage than good. Negation is kept as a token (``nao``) rather than added
to the stopword list, because "nao recebi" and "recebi" are different complaints.
"""

from __future__ import annotations

import re
import unicodedata

from sklearn.feature_extraction.text import CountVectorizer

# Manually curated Portuguese function words. There is no external source list:
# the tokens are the standard articles, pronouns, prepositions, conjunctions and
# common auxiliaries. No seller names (and no fictional house names) are in this
# list; an earlier draft included Game of Thrones house names without provenance
# and they were removed.
STOPWORDS = (  # noqa: SIM905 - a literal word list is more readable than 150 list items
    "a à às ao aos aquela aquelas aquele aqueles aquilo as até com como da das de"
    " dela delas dele deles depois do dos e é ela elas ele eles em entre era eram"
    " essa essas esse esses esta está estamos estão estas este estes eu foi fomos"
    " for foram há isso isto já lhe lhes mais mas me mesmo meu meus minha minhas"
    " muito muita muitos muitas na nas nem no nos nós nossa nossas nosso nossos"
    " num numa o os ou para pela pelas pelo pelos por qual quando que quem se sem"
    " seu seus sua suas só também te tem temos tenho tinha tu tua tuas tudo um uma"
    " umas uns você vocês vos pois porém pra pro nessa nesse nesta neste disso disto"
    " daquilo daquele daquela desses dessas deste desta sou somos são será serão"
    " seria seriam fui tive teve tiveram terá terão seja sejam"
).split()

# Marketplace-anonymization artifacts introduced by Olist when redacting seller
# or store names (e.g. "lannister" replacing a real retailer name). Kept
# separate from Portuguese function-word STOPWORDS and excluded only when a
# caller opts in via ``exclude_corpus_artifacts=True`` so previously fitted
# artifacts remain reproducible until explicitly refit.
CORPUS_ARTIFACT_STOPWORDS: frozenset[str] = frozenset({"lannister"})

TOKEN_PATTERN = r"(?u)\b[^\W\d_]{3,}\b"
MIN_TOKENS = 2


def _fold_accents(value: str) -> str:
    """Strip combining marks so accented and unaccented spellings match."""
    decomposed = unicodedata.normalize("NFKD", value)
    return "".join(ch for ch in decomposed if not unicodedata.combining(ch))


def normalize_text(text: object, *, exclude_corpus_artifacts: bool = False) -> str:
    """Lowercase, fold accents, drop links/numbers/punctuation, collapse spaces."""
    if text is None:
        return ""
    value = str(text).lower()
    value = re.sub(r"https?://\S+|www\.\S+", " ", value)
    value = re.sub(r"\d+", " ", value)
    value = re.sub(r"[^\w\s]", " ", value, flags=re.UNICODE)
    value = value.replace("_", " ")
    value = _fold_accents(value)
    tokens = value.split()
    if exclude_corpus_artifacts:
        tokens = [token for token in tokens if token not in CORPUS_ARTIFACT_STOPWORDS]
    return " ".join(tokens)


def usable_text(text: object, *, exclude_corpus_artifacts: bool = False) -> bool:
    """Whether a comment has enough words to say anything about a topic."""
    return (
        len(normalize_text(text, exclude_corpus_artifacts=exclude_corpus_artifacts).split())
        >= MIN_TOKENS
    )


def build_vectorizer(
    *,
    min_df: int = 20,
    max_df: float = 0.5,
    ngram_range: tuple[int, int] = (1, 2),
    exclude_corpus_artifacts: bool = False,
) -> CountVectorizer:
    """Count unigrams and bigrams after removing stopwords and short tokens."""
    stopwords = list(STOPWORDS)
    if exclude_corpus_artifacts:
        stopwords.extend(CORPUS_ARTIFACT_STOPWORDS)
    folded_stopwords = sorted({_fold_accents(word) for word in stopwords})
    return CountVectorizer(
        min_df=min_df,
        max_df=max_df,
        ngram_range=ngram_range,
        stop_words=folded_stopwords,
        strip_accents="unicode",
        token_pattern=TOKEN_PATTERN,
    )
