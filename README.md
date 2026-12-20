# JoyWithIn

A journey of self-discovery through Ayurveda, Yoga and Bhagavad Gītā wisdom.

Hosting: GitHub Pages. The primary experience is `index.html`,
`reflections.html#wisdom`, and `affirmations.html#explore`.

The shared catalog in `scripture-wisdom.js` uses the existing cited passages in
`nourish-data.js` and `gita-collection.js`. Texts and references are distinguished
from contemporary meanings, applications, reflections and affirmations.
The original InnerDivine affirmation collection is no longer part of the active
site; the 21-day journey now uses scripture-inspired affirmations and a separate
browser storage key. Personal affirmations, saved reflections and favorites use
their previous storage keys.

The prior versions remain in `backup-before-scripture-restructure` and
`backup-before-preview-merge`. Do not run the old manually triggered
`import-source.yml` workflow; it would overwrite this baseline with old content.

Check the catalog with `node tests/test_scripture_catalog.js`. See tests/README.md
for browser regressions.
