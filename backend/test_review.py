import pytest

from privacy import redactions


@pytest.mark.parametrize(
    "text",
    [
        "CVV 123",
        "cvv: 123",
        "CVV is 123",
        "सीवीवी १२३",
        "सीवीवी है 123",
        "CVV - 123",
        "CVV 1 2 3",
    ],
)
def test_short_card_code(text):
    start, end = redactions(text)[0]
    assert text[start:end].replace(" ", "") in {"123", "१२३"}


def test_unrelated_short_numbers():
    assert not redactions("Room 123. Do not share CVV.")
