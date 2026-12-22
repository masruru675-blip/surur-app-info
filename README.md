# Surūr website

Static site for Surūr, served by GitHub Pages. No trackers, cookies or build dependencies beyond Python 3.

- Edit pages in `pages/` (a JSON metadata block, a `---` line, then the page content).
- Run `python3 tools/build.py` to write the `.html` files at the root, then commit both.
- Styles: `assets/site.css` (Qiyam's colours from the app). The home page: `assets/story.css`, `assets/garden-core.js` (ayah counts, layout, growth rules) and `assets/garden-gl.js` (WebGL 2, no library).
- Publish on the day the app is released: the site is written as if Surūr is already on the App Store. The link is `STORE_URL` in `tools/build.py`.
- Fonts are subsets of the app's OFL fonts; licences are in `assets/fonts/`.
- `privacy.html`, `support.html` and `delete-account.html` keep their URLs because the app links to them.
