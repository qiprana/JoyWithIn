# JoyWithIn regression checks

Run from the repository root:

    python -m unittest discover -s tests -v

The static suite verifies all 18 existing Gītā themes, exact verse/meaning and
practice content, linked topic destinations, the shared navigation, and the absence
of day-based practice challenges. To enable the desktop and mobile functional suite:

    python -m pip install playwright
    python -m playwright install chromium
    python -m unittest discover -s tests -v

The browser tests use isolated synthetic data and check navigation, page errors,
overflow, search, reflection and journal persistence, personal affirmations, and
the non-saving Express & Release action. They skip if the browser is unavailable.
