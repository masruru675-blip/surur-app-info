# The immersive garden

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

1. **One lamp.** A black screen and the sound of water. One gold light, then the line “The Qur’an has 6,236 ayahs.” The light breaks into 6,236 seeds that settle into 114 beds in muṣḥaf order. Al-Fātiḥa’s 7 sit by the gate; Al-Baqara’s 286 fill a corner.
2. **The gate.** The camera drops to eye level and walks through the arch. Cypresses pass in the foreground, lamps reflect in the water channels, and the far wall is soft with depth.
3. **Wander and learn.** Your finger or cursor is a lantern. A bed you pass lights and its name rises from the soil: Arabic, meaning, ayahs. Ways of seeing, changed by a swipe, never a menu:
   - muṣḥaf order (the default);
   - revelation order: the beds lift and drift into the order they were revealed, Meccan and Medinan in two warmths;
   - juz: 30 lanterns where each juz begins;
   - sajdah: a small stone on each bed with a prostration ayah (verified data needed first).
4. **Your garden.** “Brush over what you know.” Any beds, any combination; young plants rise where you passed. Then one path of light, tonight’s portion, which you trace in order and which grows under your finger. Nights pass as the moon crosses and changes phase: a week is seven moonrises in about four seconds. Last week’s light dims to embers; nothing shrinks.
5. **Rising.** The camera lifts. The garden becomes a lit shape in the dark, then the same garden inside Surūr on a phone. “Keep it growing for real.” Join the beta. The garden stays alive behind it.

### Going straight to Surūr

The camera’s height is one rail with fixed stops: gate, ground, a quarter, the whole garden, and above it the sky, where Surūr is. So the app is always “up”.

- A quiet “Surūr” link at the top corner flies the camera straight up (about 2 s, any touch lands it at once).
- Scrolling or pinching out past the whole garden keeps rising into the Surūr view.
- `#surur` opens there directly, with the garden lit behind.
- From the Surūr view, “Back into the garden” descends to wherever you were.

The other pages (About, How it works, Pricing, Questions, Support) are linked from the Surūr view only, “outside the walls”.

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
4. **Wander and learn.** Lantern, names rising, revelation-order reflow, juz lanterns, Meccan and Medinan. Check: every fact traced to Tanzil.
5. **Your garden.** Brush what you know, trace tonight’s portion, a week of moonrises. Check: growth never shrinks; one sentence at a time.
6. **Rising to Surūr.** The lift, the phone with the app’s garden (a real screenshot), Join the beta, links outside the walls, the corner link and `#surur`. Check: from any moment, Surūr is one tap away and back again.
7. **Five nights and sound.** Skin slide, natural sounds behind one toggle. Check: sound never starts by itself.
8. **Access and fallbacks.** Reduce Motion, screen-reader text, keyboard, canvas fallback, no-JavaScript text. Check each.
9. **Polish.** Performance on the phone preset, wording, final pass.
