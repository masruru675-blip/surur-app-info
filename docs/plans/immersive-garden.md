# The immersive garden

> **23 Dec 2026: replaced again.** The app's garden is now beds of trees with colour that is deepest when revised, so the tulips on water are gone. The site draws the app's own garden from the app's own rules (`tools/garden-from-app.cjs` copies them into `assets/garden-plan.js`). The home page keeps its six screens. On Revise, colour fades over a quick month and the button brings it back; trees never shrink. How it works now covers activity and garden sharing, all-time progress and each skin's plant. `?debug` exposes `__home` or `__garden`.
>
> - Published at surur.app on 23 Dec 2026, on the owner's go-ahead, with Coming soon in place of Download. The next line is what is left before launch day.
> - Before publishing: the app live with activity and gardens sharing switched on, a check on a real iPhone, prices checked against App Store Connect, Apple's badge, and the owner's go-ahead. The owner approved the buddy sharing wording in privacy.html (commit 8473352) on 23 Dec 2026; and the Strong or Weak wording (commit dea9647) the same day; both cover the wording, not publishing.

> **22 Dec 2026: replaced.** The app's garden became a flat, still page (`docs/plans/garden-still-page.md` in the app repo), so the walled WebGL garden described below was removed. The site is now tulips on still water, one for each ayah, moving from night through morning and day and back to night.
>
> - Home, simplified the same day after a test on a real iPhone: opening, record, revise, progress, the whole Qur’an, download. One swipe moves one screen, then the scene plays by itself: one flower, Al-Mulk, then 6,236. On the Revise screen the gold fades over a quick week (gold lasts 7 days in the app) and the Revise button brings it back. The other features are on How it works.
> - `assets/water.js` draws everything; `Water` takes `show`, `set`, `camera`, `tone`, `beds`, `phone` and `roof`. The big field is drawn from rows prepared once; a slow phone gets a softer picture. `roof` keeps flowers below the words.
> - Any page opened with `?debug` exposes `__home` or `__water`, whose `step(ms)` runs the drawing forward for screenshots; `&reduce` imitates Reduce Motion.
> - Before publishing: the app live with the new garden, a check on a real iPhone, prices checked against App Store Connect, new Today and Saved screenshots (Today's card still has the old garden faintly behind it), Apple's badge, and the owner's go-ahead.

The home page is one continuous night in a walled garden of 6,236 ayahs: a bed for each of the 114 surahs and a plant for each ayah. You enter through a gate, learn the Qur’an’s shape by wandering it, plant what you know and tend it. When you rise above the garden it becomes Surūr on a phone. Nothing is saved or sent.

Decided with the owner (22 Dec 2026):

- **WebGL rebuild.** Yes.
- **Revelation order.** From Tanzil, checked (below).
- **Sound.** Natural sounds only, never music.
- **Time of day.** Always night.
- **Learning first.** As much of the visit as possible is learning the Qur’an. Anyone who came for the app can go straight to it without breaking the experience.

## Rules this keeps

- No Qur’an text anywhere. Surah names, meanings, ayah counts, juz starts, revelation order and Meccan or Medinan come from Tanzil metadata.
- No streaks, points, scores or comparison between people, and no claims about spiritual reward. No decorative religious imagery or imitation calligraphy.
- Growth comes from tending and never shrinks. Light may dim over nights; plants keep their height.
- Plain words: at most one sentence on screen at a time. Never say the app can be downloaded; use “Join the beta”.
- Free static hosting. Nothing the visitor picks leaves the browser.

## The experience

*Since 22 Dec 2026 these movements live inside the page described in “Telling people what Surūr does”: the opening plays behind the first screen, “Your garden” becomes the section demonstrations, and “Wander and learn” becomes Wander.*

1. **One lamp.** A black screen and the sound of water. One gold light, then the line “The Qur’an has 6,236 ayahs.” The light breaks into 6,236 seeds that settle into 114 beds in muṣḥaf order. Al-Fātiḥa’s 7 sit by the gate; Al-Baqara’s 286 fill a corner.
2. **The gate.** The camera drops to eye level and walks through the arch. Cypresses pass in the foreground, lamps reflect in the water channels, and the far wall is soft with depth.
3. **Wander and learn.** Your finger or cursor is a lantern. A bed you pass lights and its name rises from the soil: Arabic, meaning, ayahs. Ways of seeing, changed by a swipe, never a menu:
   - muṣḥaf order (the default);
   - revelation order: the beds lift and drift into the order they were revealed, Meccan and Medinan in two warmths;
   - juz: 30 lanterns where each juz begins;
   - sajdah: a small stone on each bed with a prostration ayah (verified data needed first).
4. **Your garden.** “Brush over what you know.” Any beds, any combination; young plants rise where you passed. Then one path of light, tonight’s portion, which you trace in order and which grows under your finger. Nights pass as the moon crosses and changes phase: a week is seven moonrises in about four seconds. Last week’s light dims to embers; nothing shrinks.
5. **Rising.** The camera lifts. The garden becomes a lit shape in the dark, then the same garden inside Surūr on a phone. “Keep it growing for real.” Join the beta. The garden stays alive behind it.

### Telling people what Surūr does (decided 22 Dec 2026)

This replaces “rising to the sky to find Surūr”. A visitor who came to learn about the app or get it must never have to play first.

**What other sites taught (checked 22 Dec 2026):**
- *Opal* (opalapp.com): the first screen is an atmospheric image, a headline, one sentence and the store badges. Each feature then gets a name and one line.
- *Endel* (endel.io): one action, “Try Today”, pinned to the top corner and repeated on every section; the immersive player is something you try, not something you must get through.
- *Apple* (AirPods Pro page): a slim bar with “Buy” stays at the top of the whole page; right under the title, “Get the highlights”, six one-line facts, before the long story.
- *Bruno Simon* (bruno-simon.com): a site that is entirely a 3D world needs a map, “I’m stuck” and respawn, and information is hard to find. Right for a portfolio, wrong for a product.

**Principles for Surūr:**
1. The first screen says what Surūr is and how to get it, from the first second. The opening plays behind the words; it never makes anyone wait.
2. One action, always in reach: a slim bar with the wordmark and “Join the beta”.
3. The garden is the backdrop and the demonstration. Exploring it freely is a choice, with a clear way back.
4. Each feature is a short name and one sentence. Nothing a visitor can already see is explained.

**The page: scrolling moves the camera.** The garden stays full-screen behind real HTML sections. Each section is one feature; as it scrolls in, the camera glides to a stop and the garden shows that feature happening. Scrolling up plays it back. One optional tap per section at most.

0. **Surūr.** Sky stop, the opening settling behind. “A private hifdh tracker. Every ayah you memorise grows in your garden.” Join the beta. “See how it works” below.
1. **6,236 ayahs, one plant each.** Whole garden; a bed for each of the 114 surahs, in muṣḥaf order.
2. **Start with what you already know.** Add it by surah, juz or page, or the whole Qur’an. Choices: Juz 30, Juz 1–5, Whole Qur’an; those beds fill, grown, with no invented history.
3. **Record in two steps.** Choose the passage, save. The camera goes to Al-Mulk; it grows a stage. “Al-Mulk grew.”
4. **Revision keeps it lit.** Light shows how recently you revised and fades over weeks. Growth never goes back. The bed dims, then a revision lights it again.
5. **Three kinds of practice, kept apart.** Memorisation, revision and recitation each have their own progress. No combined score.
6. **A revision plan you can follow.** Premium splits what you know into equal daily portions. Tonight’s portion lights as a path.
7. **With a buddy or a class.** Share totals or sessions, or join a teacher’s class. They see only what you allow; notes stay private.
8. **Yours alone.** No streaks, points or rankings. Works offline.
9. **Keep it growing.** Sky stop again. Join the beta · Wander the garden · How it works, Pricing, Questions, Support.

**Wander the garden** (a quiet link in the bar and at the end) hides the words and gives the full camera rail and the learning layer (names, revelation order, juz). “Back to the page” returns to the same place.

**For everyone:** the words are ordinary HTML, so search engines, screen readers, keyboards, Reduce Motion and devices without WebGL all get the full story; the garden is decoration there (still frames without WebGL). Phones: the words sit in the lower third, the garden above. No scroll locking.

## Look and feel

**Style (decided 22 Dec 2026): clean low-poly up close, a plan of light from above.** No attempt at realism: flat-shaded faceted plants, walls and ground in a small night palette, crisp edges (antialiased canvas, no blur or glow pass), small crisp lamps. From the quarter upward the plants become one dot of light per ayah (bigger as it grows, gold while recently revised) and each bed is outlined in a thin gold line. The opening's seeds land as those dots. The notes below predate this choice; where they ask for glow or realism, this wins.

- **Light is the material.** Lamplight, embers, fireflies, moving light on the channels, a soft bloom on tended plants. Darkness does half the work.
- **Depth.** A tilted 2.5D world: foreground cypresses, beds, walls and sky move at different speeds. Plants sway slightly.
- **The real sky.** Slowly turning stars and tonight’s moon phase, worked out on the device.
- **Five nights.** Qiyam (lamps), Riwaya (ink on paper), Hajar (stone and brass), Ward (roses), Bahr (water), each a night version, changed by a slow slide.
- **Type in the world.** Names rise above their beds, not in overlays. Newsreader, Source Sans 3, Noto Naskh Arabic.
- **Gestures.** Touch is light (look and learn). Drag is a brush (plant, trace). Scroll or pinch is height on the rail, always settling on a stop. At most one quiet button, only when there is a choice.
- **Sound** (off until chosen, one toggle): water, wind in cypresses, night insects, a rustle when a plant grows.
- **Stillness.** Stop touching and the camera drifts slowly while the fountain runs.

## Data

Revelation order, from `QuranData.Sura[i][2]` in https://tanzil.net/res/text/metadata/quran-data.js (CC BY 3.0), surahs 1–114 in muṣḥaf order. Checked: a permutation of 1–114; Al-ʿAlaq is 1, Al-Fātiḥa 5, An-Naṣr 114; the site’s 27 Medinan surahs take orders 87–114, and the only Meccan surah in that run is Ar-Raḥmān (97), as Tanzil labels it.

```
[5,87,89,92,112,55,39,88,113,51,52,53,96,72,54,70,50,69,44,45,73,103,74,102,42,47,48,49,85,84,57,75,90,58,43,41,56,38,59,60,61,62,63,64,65,66,95,111,106,34,67,76,23,37,97,46,94,105,101,91,109,110,104,108,99,107,77,2,78,79,71,40,3,4,31,98,33,80,81,24,7,82,86,83,27,36,8,68,10,35,26,9,11,12,28,1,25,100,93,14,30,16,13,32,19,29,17,15,18,114,6,22,20,21]
```

Still to fetch and check before use: sajdah positions (Tanzil `QuranData.Sajda`).

## Technical approach

- **Plain WebGL2, no library.** No download or install, a small payload and full control. Instanced plants (6,236 instances), one bloom pass, a depth haze, glow at low resolution. three.js is the fallback if this proves slow to build; adding it needs the owner’s yes.
- **Budget.** 60 fps on a recent iPhone at the whole-garden stop. Under 250 KB of script before fonts.
- **Fallbacks.** No WebGL2 or a low-power device: the current canvas garden. Reduce Motion: still compositions that cross-fade, with no camera flights or falling seeds. Screen readers: each movement written as short text, with the same choices as buttons. Keyboard throughout.

## Phases

Each phase ends with a look in the built-in browser at desktop and phone sizes, no console errors, and a commit on `website-redesign`. Nothing is pushed without the owner’s approval.

1. **Renderer.** WebGL2 set-up, instanced plants in all 114 beds, walls, channels, night sky with stars and moon phase, bloom. Check: whole Qur’an at 60 fps on desktop, smooth on the phone preset.
   Done 22 Dec 2026: preview at `garden-gl.html` (not linked, `noindex`; `?debug` adds `__gardenBench`). About 3.5–4 ms a frame at 2× resolution in the built-in browser, desktop and phone preset. Shared data and layout are in `assets/garden-core.js`; the live garden still uses its own copy until phase 8.
2. **Camera rail.** Stops (gate, ground, quarter, bed, whole, sky) with settle, wheel, pinch, drag and keys. Check: never lost; always one gesture back.
   Done 22 Dec 2026. Wheel = one stop per notch; tap = one stop closer there (outside the walls, one back); drag at a quarter or bed moves and settles on the nearest, with a flick carrying it on; at the whole garden, the sky and eye level the view leans with the hand and springs back; a swipe at eye level goes to the next bed; pinch settles by height; arrows, Enter/+, Escape/-, Home. A “Whole garden” button shows away from the whole garden. Checked by script for every step and in the built-in browser at desktop and phone sizes.
3. **Opening.** Lamp, line, 6,236 seeds, the walk through the gate. Check: about 8 s, skippable by any touch, still version under Reduce Motion.
   Done 22 Dec 2026. Darkness, one light (1 s), the line (2.2–6.8 s), 6,236 seeds flying to their beds in muṣḥaf order (3.6–7.4 s) as the garden brightens and each ayah rises as a seedling, then the camera comes down to the gate (8.2–12.5 s). The seeds land by about 8 s; the walk to the gate takes the rest. Any tap, scroll or key ends it at the whole garden. Reduce Motion: the line over a still garden that fades in. The sample garden now needs `?sample`.
4. **The story.** Bar with Join the beta, the hero, sections 1–9 as HTML with the camera tied to scroll. Check: what Surūr is and how to get it are readable in the first second at desktop and phone sizes; scrolling never gets stuck.
   Done 22 Dec 2026 on `garden-gl.html`. Sections are real HTML; the camera blends between each section’s stop as you scroll (Reduce Motion: straight to the nearer stop). A lens shift frames the garden in the part of the screen the card leaves free (above it on phones, beside it on wide screens), and only while a card shows. The bar’s Join the beta appears only when no other one is on screen. The opening plays behind the first screen without a line or a walk. Wander and “Back to the page” are in (the learning layer is phase 6). Bed views look down more steeply near the south wall so the camera never ends up outside it. Join the beta links to about.html until the beta link exists.
5. **The demonstrations.** Each section’s garden moment (fill what you know, Al-Mulk grows, light fades and returns, tonight’s path). Check: growth never shrinks; each matches the app’s rules.
   Done 22 Dec 2026. Each plays by itself when its section is nearest, with at most one button. Known: Juz 30 fills in muṣḥaf order at 7 growth days, the app's value for memorised before joining, with no light; the button adds Juz 1–5. Record: Al-Mulk is outlined, grows and lights; each press is another day. Light: 30 days pass in about 3 seconds on the app's own curve, and a revision brings the light back. Plan: Juz 30 in seven equal portions (by ayah), one after another. Growth targets only ever rise (`Math.max`). Nothing is stored. Reduce Motion: growth and camera are immediate, and light still changes. Shrubs were remodelled, and light now warms the leaves. Not checked: a real iPhone, the no-WebGL fallback (phase 8).
   Trimmed 22 Dec 2026 after a full review, which replaces the section list above: known, record, light, Today (a real screenshot), plan, three kinds, buddy or class, end. The first screen says what the app does, and the garden is labelled Premium, as in PRODUCT.md. No WebGL, or a lost 3D view, leaves the words over a plain night. Before publishing: a working Join the beta link, the owner's approval of privacy.html, a real-iPhone test, and garden-gl replacing index.html.
   Home page 22 Dec 2026: this page is now pages/index.html; the canvas garden, About and the spine story are gone. Phases 6 and 7 wait until after launch; the fallback and home-page parts of phase 8 are done. Wander is in the footer. The App Store link is `STORE_URL` in tools/build.py.
   Critical review 22 Dec 2026: the first and last screens stand inside the gate; the beds by the gate grow on opening and the whole garden fills in on the last screen and in Wander (`uBloom`, a preview that never touches the visitor's own growth). Leafy plants replace the faceted lumps. Touch carries the light. Sharpness drops on devices that can't keep up. "Three kinds of practice" is on How it works only. Fixed: a wrong term in inv() that distorted the sky and misplaced taps and the light.
6. **Wander.** Free mode with the rail and the learning layer: names, revelation order, juz, Meccan and Medinan. Check: every fact traced to Tanzil; one tap back to the page.
7. **Five nights and sound.** Skin slide, natural sounds behind one toggle. Check: sound never starts by itself.
8. **Access and fallbacks.** Reduce Motion, screen-reader text, keyboard, canvas fallback, no-JavaScript text. Check each.
9. **Polish.** Performance on the phone preset, wording, final pass.

## 22 December 2026: launch wording and the other pages

- The site is written as though the app is on the App Store. Publish it on the day the app is released, not before.
- Home shows a recording being saved (Yaseen 1–12), soil stays bare until an ayah is memorised, and the view from above is tilted and moonlit.
- Every page now uses the same garden and shell from `tools/build.py`; a file in `pages/` holds only its sections. `data-stop` sets the camera, `data-bloom` previews a grown garden, `quiet` in the page's settings lowers the frame rate for reading pages.
- How it works: a walk through the garden with the app's screens. Pricing: the two plans side by side. Questions: each answer opens on a different bed. Support, privacy and delete account: solid panels for reading. 404: a bare bed.
- After changing anything in `assets/`, raise `V` in `tools/build.py`.
- Not checked: a real iPhone, and prices against App Store Connect.

## Copy, screenshots and demonstrations, 22 December 2026

- Copy rewritten on every page. Home order: what you know, record, Today, light, the app's garden, the revision cycle, sharing, your record, download.
- Six screenshots retaken in night colours from the masrur2 demo account, with a fuller history recorded through the app (Juz 28–30, Al-Kahf 1–49, Yaseen 1–24, Al-Faatiha). `app-cycle.jpg` and `app-garden.jpg` are new. The recording demonstration is Yaseen 13–24 and must match those pictures.
- The plan demonstration covers Juz 29 and 30: 549 lines, 36.6 pages of 15 lines.
- `tools/build.py` adds `?v=` to pictures; raise `V` after replacing one.
- The QR code points at the App Store page in `STORE_URL`. Remake it if that changes.
- Still to check before publishing: a real iPhone, and prices against App Store Connect.

## Steady scenes and smooth light, 22 December 2026

- The home page (`data-stage`) keeps every card in one fixed place and changes it as the page scrolls; the camera rests on each scene. If a card doesn't fit the screen, or 3D is lost, it falls back to ordinary scrolling.
- `lightWanted(i, now)` says how lit an ayah should be at a given time, and the light follows it. Don't schedule light changes per ayah: a later one overwrote an earlier one, so replaying the cycle showed nothing.
- A demonstration starts once the camera has arrived.

## Opening without seeds, 22 December 2026

The owner found the flying seeds off-putting, so they are gone (this replaces the seeds described above). The garden comes up out of the dark, the lamps light from the gate to the far wall and the plants rise behind them, in about four seconds. Reduce Motion and the other pages only fade in.

## Phones, 22 December 2026

- On phones the home page has no boxed cards and no solid bar: the words lie along the bottom on a fade, and each scene is framed by its own words (`lensYs`), not by the tallest card.
- App screens are left out, or cropped to the part that matters (Today). `data-narrow` gives a scene a different view on phones.
- With no cursor, the view drifts slowly and leans with a sideways drag.
- The demonstrations use Juz 28 to 30 (831 lines, 1,132 ayahs). Free and Premium are explained only on Pricing and in one answer.

## One day, 23 December 2026

- Home is seven screens: opening, choose the juz you know (any mix), today's revision with Record, have someone check it, watch your garden grow, revise to keep it bright, the whole Qur’an.
- Buddies do not revise together in the app. They see what you choose to share and can approve what you record, so the site says only that.
- Desktop has its own layout: words left, a full phone, the garden on the right. Names show on hover, or on touch and hold.
- How it works opens with one phone to tap through (Today, Record, Cycle, Progress) in place of four long sections.
- Not checked by Claude: smoothness on a real iPhone. The owner checked it the same day: smooth.
- Fixed the same day after a test on a real iPhone and laptop: the desktop fell back to the still page in windows under about 900 px tall (test 1440×780 and 1280×600, not only 900). On phones the garden stays still behind the app's screens, screens no longer show through each other, and the mist is drawn on a small picture, which halves the drawing work. Check motion from a screen recording of the simulator, not from still pictures.
- The optional sound was removed at the owner's request, and the colour on Revise now fades in about 2 seconds instead of 5.
- On a phone each swipe is one slow flight (`fly` in `home.js`): the garden is drawn at both ends, and halfway on a long one, and the browser moves those pictures. The owner's iPhone 16 Pro draws a page only 30 times a second, even at rest, which looks like Low Power Mode, and moving finished pictures should not be held to that. Following the finger exactly felt far too quick, and redrawing every step was not smooth enough. Wide screens and reduced motion keep the timed moves.
- On a phone one swipe is one scene (`turn` in `home.js`), and the next waits until the last has nearly arrived. Timings from the owner's iPhone showed screens changing every 0.6 to 1.6 seconds while each movement needs about 2, so every animation was cut short. Test with real taps: `.click()` from a script hid that a lost style had made the juz and Revise buttons untappable.
- The flight pictures contain the mist and pattern, so the background slid with the trees and snapped back on landing. Short moves, and any move between Record and Revise, now glide the live garden instead; long zooms blend from and into it. Check the first and last frame of every flight is a whole, unshifted picture.

## 23 December 2026: one voice and one sky (v86)

The owner chose the voice in `docs/VOICE.md`. All pages except the privacy policy and account deletion were rewritten in it, with the Free and Premium lists taken from app 0.14.0. Every page now has the home page’s night sky, colours and edge-to-edge gardens. The daytime colours are gone.

## Shorter walkthrough and beds to explore, 23 December 2026 (v100)

The owner asked for every main feature, without a long line of screens before the download link, and for a choice of skin and time of day at the start. This replaces the seven screens and the night-only sky above.

- Home is five screens: opening with the skin choice, the juz you know, today's revision, one surah growing, fading and coming back, then six beds to explore (Today, Recording, Progress, Garden, Buddies, Classes). Each bed opens for a few seconds of the app. Visited beds return to full colour. Free and Premium are not mentioned.
- The beds are extra beds (115 to 120) in the same garden, so opening one is a flight and not a new page. `open`, `shut` and `next` in `home.js`.
- The skin and time of day travel in the last part of the address (`#~ward.day`), which browsers never send to a server. Nothing is saved. `site.js` changes them and sends `look`, then `worn`.
- The phone shows the app's screens as HTML (`tools/screens.html`, `tools/tour.html`, `assets/app.css`, `assets/app.js`), so they follow the skin. Colours, icons and textures come from the app: run `node --no-warnings tools/look-from-app.mjs` after its skins change. Spacing was measured against the app on an iPhone 17.
- The small garden inside the phone is built while the visitor looks at the beds. Built on opening, it held up a frame for 79 ms.
- Checked in a desktop browser at 402×690, 375×553, 720×390 and 1280×720. Not yet checked on a real iPhone. The owner tries it there before it is published.
- The site's links stand at the foot of the last screen (v101). They used to scroll up over the beds, and hid Back and Next if a bed was opened while they were showing.
- Each phone screen waits at its first frame while the phone rises, then plays once (v102). It used to play on the way up and again on arrival.

## Skins get their own screen, 24 December 2026 (v103)

- Home is six screens. The skin choice moved from the opening to the second screen: five plants named in their own lettering, the app's own description of each, and Day or Night. The opening keeps one button.
- On a phone the trees have the room, one whole bed of them. A wide screen also shows the app's Today screen. A sideways swipe, or the left and right keys, goes to the next skin.
- The app also has a morning. It is left out here because its garden is the same as by day.
- While a skin's colours fade in, screens out of sight are left out of the fade (`is-still`). They cost most of the dropped frames.

## The sample phone and the skin button (v104, 24 Dec 2026)

- `assets/tour.js` runs the phone on How it works as a small copy of the app: recording (all three kinds, by suggestion, surah, juz or page), the cycle, Progress, People, You, Appearance and the garden. A record changes Today, the ring, Progress and the garden, and is gone when the page closes. Its sums come from `assets/cycle.js`, which `node tools/cycle-from-app.mjs` checks against the app's own code.
- Screens are in `tools/tour.html` and `tools/screens.html`. `data-do` says what a part opens. A tap on a part that does nothing here lights up the ones that do.
- Every page has a skin button beside the moon (`WEARING` in `tools/build.py`). The words tree and rose follow the skin through `data-word`.

## Matching the app's next build (v105, 24 Dec 2026)

- The sample phones stand the person's own trees on Today, Progress and You (`trees` in `assets/app.js`), by the rules in the app's `src/domain/tree-row.ts`. Colour returns from left to right after a revision. One difference: the site stands them in the passage's own order, so what was just recorded is easy to see.
- The Saved screen shows the surah that grew, in its bed. You → Existing memorisation works: tap a juz or a surah and it is planted, then counted in Progress and the garden.
- Page titles use the display face everywhere, as in the app.
- App pictures and the link preview were retaken from the demo account.
- None of this is in a TestFlight build yet (build 51 is older).

## Existing memorisation: Pages, and finding a surah (v106, 24 Dec 2026)

- Pages works, with copies of recording's two pickers (`host()` in `assets/tour.js` says which copy is in use). Juz, Surahs and Pages are three views of one choice, so nothing is counted twice. "Find a surah" is a real field and searches as the app does, except by English name, which the site has no list of.
- By keyboard, focus stays with the button pressed, or goes to the new page's title.

## What doesn't open looks like a label (v107, 24 Dec 2026)

- On How it works, only what opens keeps an arrow, a filled button or bold text. The rule is at the end of `assets/app.css` and goes by `.has-go`, which `lay()` adds to whatever has a `data-do`, so a new control needs nothing else.
- The cycle's length and Days / Pages a day choices became one line, "Length 14 days". The filter and list icons are left out.

## Classes, iPad, and the next build held back (v108, 25 Dec 2026)

- Live, matching TestFlight build 58 (0.19.0): the class week as a square for each day, on Home and in the sample phone. On How it works a visitor can approve waiting records and see them arrive in the week. Wording covers agreeing before sharing, checking in one place, report periods, iPad, and iOS or iPadOS 16.4.
- Held behind `NEXT` until the next build: the logo, and the garden seen near or whole. Home gets a screen, "Now step back": it opens on the surahs picked, then the same trees travel to their places among all 114. A switch turns it round at any moment, and a tap on a part goes closer. The sample phone's garden and the buddy's garden have the app's middle button.
- `assets/garden.js` draws both views when it is made with `four: true`. The layout and travel rules come from the app through `tools/garden-from-app.cjs`.
- `tools/look-from-app.mjs` reads the panel patterns from `src/components/texture-tiles.ts`, where the app moved them.

## v109: show, don't tell (25 December 2026)

The owner asked for copy that shows and doesn't explain. The rule is at the top of `docs/VOICE.md`.

- The opening has only "Keep your hifdh alive" and the App Store line. Around the phone, up to four pale surahs get their colour back one after another (`revive()` in `assets/home.js`), 2.4 seconds apart as on the app's welcome page. On a wide screen each is named in turn. It plays once and doesn't run under Reduce Motion.
- Headings are plain names, and lines that explained, reassured, joked or described the screen are gone from every page except privacy and account deletion, whose wording is unchanged.
- Skin descriptions are gone: the garden changes as you tap.
- Hidden text for screen readers, page titles and search descriptions still say what Surūr is.

## v110: the petal logo (25 December 2026)

The owner chose to put the new logo on the site before the app's next build. The header, the icons and the link preview have it now. The email banner and the garden's two views are still held by `NEXT`.

## v111: the garden's two views and the email banner (25 December 2026)

The app's build 59 (0.20.0) is on TestFlight, so everything held is live: the "Your garden" screen, the same view in the phone on How it works, and the petals on the account emails' banner. Layout, skins and cycle data were rebuilt from that build and came out unchanged. In Safari on the iPhone 17 simulator the glide between the views ran at 60 frames a second (longest frame 20 ms).

## v112: swiping on phones works again (25 December 2026)

- What was done: v109 added a counter named `turn` for the opening's returning colour.
- Expected: a swipe moves one screen.
- What happened: `turn` was already the function that handles swipes, so on phones every swipe failed from v109 to v111. Desktop used other code and kept working.
- Fix: the counter is `revival`, and `tools/build.py` now stops if a script declares a name twice. Before publishing a change to `assets/home.js`, swipe through the page by touch; jumping with `__home.at()` skips the swipe code.

## v113: the way into the garden, as in build 60 (26 December 2026)

Checked against the app's build 60 (0.21.0). On Today and You the leaf is now a button named Garden. Progress has a picture of the garden that opens it (`picture()` in `assets/app.js`) in place of its leaf, and in the tour that page now scrolls under its tabs. The Goals row on You is still in the app, so it stays; what the app removed was the one on its Your plan page.

## v114: a design review of the whole site (26 December 2026)

The owner asked for a critique of every page against a set of professional design prompts, and for all of the fixes.

- Background: the drifting smoke is gone. One still pool of light lies over the garden, and beds come out of the dark beside the words. Sparks and birds stay inside the garden.
- Type: headings are much larger and share one left edge with the header and footer on every page.
- "Look round": six tall beds side by side (a list on a phone), each with its name, in place of six identical cards.
- How it works shows Patterns, the printable report and the class week, which had only words. The report's figures are the app's own sums for the sample account, and its wording is from the app's `progress-report.ts`.
- Pricing is one table. Questions and Support are ruled lists. Privacy and account deletion have new layout and the same words.
- Upright iPads have their own type size.
- Fonts are `.woff2`, about a quarter smaller. `tools/lib/brotli.py` lets fontTools write them with Node's brotli, so nothing needs installing.
- Keyboard: focusing "Skip to content" no longer scrolls the page to the top, and the six beds can be focused only while they are on screen.
- If a scene fails, the page falls back to ordinary scrolling (`plainly()` in `assets/home.js`).

## v115: the garden comes back if Safari drops it (26 December 2026)

- What was done: opened the site in Safari on the iPhone 17 simulator while the Mac was overloaded.
- Expected: the garden and the phone.
- What happened: Safari took the WebGL context away as the page opened. Setting up the garden threw an error, so the page showed only words, for good.
- Fix: the garden waits, and sets itself up when Safari gives the context back (`setup()` and `built` in `assets/garden.js`). Checked by dropping the context at the start and again mid-page with `WEBGL_lose_context`.

**v116, 26 Dec 2026.** Swiped the live site through in iPhone Safari, both ways, with the app tour and every page. Two faults fixed: on Look round, the bottom of the Progress screen sat behind the Back and Garden buttons, so the phone now shrinks just enough (`--fit`) to end above them, on small phones too; and on Pricing, Free sat lower than Premium. The simulator can't show how smooth the site is on a real iPhone.

**v117, 26 Dec 2026.** On a phone, What you know ↔ Today's revision changed the garden's arrangement at once: the two views are almost the same size, so the swipe took the short path in `fly()`, which moved the camera but not the beds. The beds now travel (`w.glide(to, ms, from)`), as they already did on a wide screen. It was the only pair of scenes with this fault. Elsewhere, fold-outs, the Buddies card and the words under the app tour now open, close or fade instead of switching at once.

**v118, 28 Dec 2026.** Two things the app's next build needs, not linked from anywhere on the site. `app-version.json` says the oldest version that still works: keep it at 0.0.0 until the app asks, as a higher number locks people out. `join.html` opens class links (`/join#CODE`): the code is read in the browser only. It is `noindex` and not in the sitemap. The App Store button appears on it once `RELEASED` is True.

**v119, 28 Dec 2026.** Two pages from the app's marketing plan.

- `revision-planner.html`: choose whole juz or surahs and 7, 10, 14 or 30 days, or 2, 3, 5 or 10 pages a day. `assets/planner.js` draws it; the sums are the app's, in `cycle.js`. `node tools/cycle-from-app.mjs` compares every day of 56 plans with the app's `splitIntoCycle`. A pass is 120 days at most, as in the app, and the page says so when that makes the days longer. Nothing is saved, sent or put in the address. It opens on Juz 30.
- `teachers.html`: the working phone, opened on a class (`{{TOUR:invite}}`), with new screens for the class link, people asking to join, the report and notes, from the app's 0.23.0 code. Its QR code opens this page, not a class. Attendance, groups and tasks are left out: the app removed them in 0.19.0.
- The home page's footer has Planner and Teachers in place of How it works (it is in the bar) and Support (it is on Questions), so it stays on one line on a phone.

**v120, 28 Dec 2026.** Tried with `RELEASED = True` on a copy: every page builds with the button. The planner's button touched the link above it; spaced.

**v121, 28 Dec 2026: a preview, waiting for the owner.** `surur.app/preview` is the home page built round the revision planner. It is `noindex`, out of the sitemap and linked from nowhere; `index.html` is unchanged.

- New scene, One pass, between What you know and Today's revision: 7, 10, 14 or 30 days (longer for more juz, so a day is half a juz at most), and the garden is revised day by day. By the app's rule a tree pales over the month after its day, so in a long pass the first juz are already fading by the end.
- See the plan opens the whole list, to print or copy, drawn by the same code as the planner page (`window.SururPlanner`). Pointing at a bed also gives its day.
- "Your garden" is left out, so there are still seven screens. How it works still has it.
- Files: `pages/preview.html`, `assets/home-next.js`, `assets/home-next.css`, and the `trial` lines in `tools/build.py`. If chosen: these replace `pages/index.html` (keep its title and search data) and `home.js`, and the CSS joins `site.css`. If not: delete them.
