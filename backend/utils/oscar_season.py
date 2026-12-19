import datetime


def current_year() -> int:
    """The film year of the ceremony currently in focus.

    From November on, the upcoming ceremony honors this year's films. Before
    November (including the Jan-Mar run-up to the ceremony), the relevant
    ceremony honors last year's films.
    """
    now = datetime.datetime.now()
    return now.year if now.month >= 11 else now.year - 1
