# Surūr website

Static site for Surūr, served by GitHub Pages. No trackers, cookies or build dependencies beyond Python 3.

- Edit pages in `pages/` (a JSON metadata block, a `---` line, then the page content).
- Run `python3 tools/build.py` to write the `.html` files at the root, then commit both.
- Styles: `assets/site.css`, with the app's five skins by day and night in `assets/skins.css` (written by `node --no-warnings tools/look-from-app.mjs`) and its screens in `assets/app.css`, `assets/app.js` and `tools/screens.html`. Drawing: `assets/garden.js` (the app's garden: a bed for each surah, a tree for each ayah; WebGL 2, no library), `assets/garden-plan.js` (layout, plant shapes and colours copied from the app; if the app's garden changes, run `node tools/garden-from-app.cjs`), `assets/quran-data.js` (surah names, ayah counts, juz starts) and `assets/home.js` (the home page's scenes).
- Home page: `assets/home.js` (six screens, seven with `NEXT` on, the last with six beds to explore). The juz picker's example day comes from `assets/cycle.js` and `assets/cycle-data.js`; `node tools/cycle-from-app.mjs` rebuilds the data from the app and checks the results against the app's own rules. Nothing a visitor picks is saved or sent.
- After changing anything in `assets/`, raise `V` in `tools/build.py` and rebuild.
- The address is `BASE` in `tools/build.py` (surur.app). The build writes `CNAME`, `robots.txt` and `sitemap.xml` from it. surur.app went live on 23 Dec 2026: the web records in Cloudflare are "DNS only" (four A records and www), and GitHub Pages enforces HTTPS. The old github.io links redirect. The domain is verified in GitHub; keep its `_github-pages-challenge` TXT record in Cloudflare.
- Google Search Console: surur.app is verified by its `google-site-verification` TXT record in Cloudflare (keep it), and `sitemap.xml` was submitted on 23 Dec 2026. Still to do: Bing Webmaster Tools can import it from there; set surur.app as the Marketing URL in App Store Connect.
- `assets/img/email-banner.jpg` is the picture at the top of the app's account emails. No page uses it; never delete or rename it.
- `main` is the published site and is kept the same as the latest finished work (owner's decision, 23 Dec 2026).
- Until the app is released, `RELEASED = False` in `tools/build.py` shows "Coming soon" in place of the download buttons and QR codes. On launch day set it to `True`, raise `V`, rebuild and publish.
- **What only the app's next build has** (the email banner with the new logo, and the garden's view of the whole Qur'an) is built but held: `NEXT = False` in `tools/build.py`. To look at it, run `python3 tools/logo-from-app.py`, then `python3 tools/build.py --next`, and open `next-preview/`. On the day that build is out: run `python3 tools/logo-from-app.py`, set `NEXT = True`, raise `V`, rebuild, and commit everything it changed in `assets/img`. The account emails load the banner from this site, so they change at the same moment. The rest of the site has had the petal logo since 25 Dec 2026 (owner's decision).
- Fonts are subsets of the app's OFL fonts and its MIT icons; licences are in `assets/fonts/`.
- `privacy.html`, `support.html` and `delete-account.html` keep their URLs because the app links to them.
