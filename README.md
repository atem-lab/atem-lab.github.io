# atem-lab.com

The site at https://atem-lab.com (GitHub Pages, the org's site). `north-star/` is North Star's product page (one page, hand-written: the pieces are drawn after the app and move with the scroll). The app itself is `atem-lab/north-star-app`, at https://north-star.atem-lab.com/; `404.html` sends its old links under `/north-star/` on. `logos/` shows every logo.

`kit/<tag>/` is a copy of [atem-lab/kit](https://github.com/atem-lab/kit) at that tag: the ASCII backdrop, the agent (North Star's page draws it), the mark, the name's CSS, tokens and fonts. Don't edit it here. To move to a new version: change the kit and tag it, wait for its CI (it makes the release), and run `scripts/kit.sh <tag>`: it swaps the folder in only once the whole tag has arrived, points every page at `/kit/<tag>/`, and removes a version folder no page asks for any more. Then look at the site and commit. An older tag moves back the same way. Each version has its own folder so a browser's cache can never mix two versions' files. The same run brings the tag's icons and link previews (its release's `icons.zip`, drawn by the kit's CI): each one the site already serves is replaced, and a changed one's `?v=` goes up wherever it is asked for.

`de/` is the German site, written by `scripts/de.py` from the English pages: change the English page (or the German words in `scripts/de.py`), run `python3 scripts/de.py`, and never edit `de/` by hand. Each page names its other language (`hreflang`, and in `sitemap.xml`); a new page that search engines should find goes into `sitemap.xml` in both languages.

All rights reserved: see [LICENSE](LICENSE).
