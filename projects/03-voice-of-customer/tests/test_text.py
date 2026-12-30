from voice.text import STOPWORDS, build_vectorizer, normalize_text, usable_text


def test_normalize_text_strips_markup_and_folds_accents():
    raw = "  NÃO recebi o produto!!!\r\nhttps://example.com/ pedido 123_456  "
    assert normalize_text(raw) == "nao recebi o produto pedido"
    assert normalize_text("nao recebi") == normalize_text("não recebi")


def test_normalize_text_handles_missing_values():
    assert normalize_text(None) == ""
    assert not usable_text("   ")


def test_vectorizer_drops_stopwords_and_keeps_bigrams():
    vectorizer = build_vectorizer(min_df=1, max_df=1.0)
    matrix = vectorizer.fit_transform(
        [
            "entrega atrasada produto nao chegou muito",
            "entrega atrasada ainda aguardando",
            "produto veio com defeito",
        ]
    )
    terms = set(vectorizer.get_feature_names_out())
    assert "entrega atrasada" in terms
    assert "muito" not in terms
    assert matrix.shape[0] == 3


def test_stopwords_have_no_fictional_seller_names_and_drop_accents_consistently():
    lowered = {word.lower() for word in STOPWORDS}
    for token in (
        "lannister",
        "baratheon",
        "targaryen",
        "stark",
        "greyjoy",
        "arryn",
        "tully",
        "tyrell",
        "martell",
        "bolton",
    ):
        assert token not in lowered
    vectorizer = build_vectorizer(min_df=1, max_df=1.0)
    matrix = vectorizer.fit_transform(["nao recebi produto", "não recebi produto"])
    terms = set(vectorizer.get_feature_names_out())
    assert "nao" in terms and "não" not in terms
    rows = matrix.toarray()
    assert rows.shape[0] == 2
    assert (rows[0] == rows[1]).all()
