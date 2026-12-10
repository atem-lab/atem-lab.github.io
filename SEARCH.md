# Search: decisions and what is still to do

How the site is found, what was decided and why, and what waits. How to keep titles, structured data and `llms.txt`
up to date is in the README.

## Decided

- **Orrery has no page of its own yet** (2026-12-06). Orrery is still an idea. An empty page with no link to it from
  ATEM's pages would not help: search engines find and weigh a page by the links to it, and leave a page with little in
  it out of the index ("crawled, currently not indexed", or a soft 404). Until then Orrery is the home page's section
  (`/#orrery`) and a `SoftwareApplication` in the home page's structured data. Make `/orrery/` (and `/de/orrery/`, in
  `sitemap.xml` with `hreflang`) when there is something real to say and show, linked from the home page.
- **"ATEM" alone won't rank.** The name is shared with Blackmagic Design's ATEM switchers, ATEM Structural Discovery
  (atem.bio) and atem.com. Titles and descriptions therefore carry what we do (software lab, AI context, context layer
  for AI, AI agent, idea workspace), and the structured data names ATEM Lab and atem-lab as other names.
- **IndexNow** (2026-12-06): after each push to main, once Pages has published it, the Action
  `.github/workflows/indexnow.yml` runs `scripts/indexnow.py`, which tells IndexNow (Bing, Yandex, Seznam, Naver; not
  Google) which pages in `sitemap.xml` changed since its last run that succeeded (a run that waited behind another is dropped when a newer push's comes; the next one still sends its pages), so Bing needs no URL sent by hand. The key is the
  `<32 hex>.txt` file at the root: public on purpose, keep it served. Google still needs Search Console (below).

## To do

- done 2026-12-10: **LinkedIn company page** https://www.linkedin.com/company/atem-lab/ (website atem-lab.com, both
  founders on it). Its address is in the Organization's `sameAs` (`index.html`, German page through `scripts/de.py`) and
  in `llms.txt`; if its address ever changes, change both. Still open on LinkedIn itself (the owner's to do, in the
  page's admin view): the location (München) is missing, the type says Partnership, the logo is the wordmark at the
  square's foot (small sizes want the colour cursor alone, like the favicon and GitHub's), and there are no posts yet.
- **Links to the site from elsewhere** (for a new site these count more than anything on it):
  - the founders' LinkedIn profiles (Experience: ATEM, with https://atem-lab.com) and atahankilc.github.io link here;
  - Manage and More / UnternehmerTUM: ask to be listed among the programme's teams, with a link;
  - done 2026-12-06: the GitHub organisation's profile (website, description, Munich, and a profile README from the
    repo atem-lab/.github, `profile/README.md`, local ~/Documents/atem-github-profile; change it when a product changes).
    atem-lab.com is verified for the organisation (2026-12-06; keep the TXT record `_gh-atem-lab-o` at GoDaddy). Its
    security policy is `SECURITY.md` in that repo (it applies to every repository without its own; GitHub's private vulnerability reporting is on in each, and a new repository needs it turned on too); its picture is `avatar.png` there (the colour cursor alone on black: the site's `icon-512.png`, like the favicon): redo it when the logo changes;
  - Product Hunt: launch North Star there when it is ready for strangers (a launch day brings visitors and a lasting link);
  - startup directories once there is something to show: Crunchbase, Dealroom, TUM's and Munich's startup lists.
- **After each change to titles or structured data**: Google Search Console, URL inspection, request indexing for the
  changed pages; check Enhancements for structured data errors. (A "Software app" warning for a missing rating is
  expected and harmless: there are no ratings to show.)
