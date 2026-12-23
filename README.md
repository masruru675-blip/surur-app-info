# Surūr website

Static site for Surūr, served by GitHub Pages. No trackers, cookies or build dependencies beyond Python 3.

- Edit pages in `pages/` (a JSON metadata block, a `---` line, then the page content).
- Run `python3 tools/build.py` to write the `.html` files at the root, then commit both.
- Styles: `assets/site.css` (Qiyam's colours from the app). Drawing: `assets/garden.js` (the app's garden: a bed for each surah, a tree for each ayah; WebGL 2, no library), `assets/garden-plan.js` (layout, plant shapes and colours copied from the app; if the app's garden changes, run `node tools/garden-from-app.cjs`), `assets/quran-data.js` (surah names, ayah counts, juz starts) and `assets/home.js` (the home page's scenes).
- After changing anything in `assets/`, raise `V` in `tools/build.py` and rebuild.
- Publish on the day the app is released: the site is written as if Surūr is already on the App Store. The link is `STORE_URL` in `tools/build.py`.
- Fonts are subsets of the app's OFL fonts; licences are in `assets/fonts/`.
- `privacy.html`, `support.html` and `delete-account.html` keep their URLs because the app links to them.
