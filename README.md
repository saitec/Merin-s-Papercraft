# 📰 Merin's corner of the internet ✂️ The Merin Times

```
 ═══════════════════════════════════════════════════════════════════════
   T H E   M E R I N   T I M E S          Bengaluru edition · Est. 2026
 ═══════════════════════════════════════════════════════════════════════
   Welcome to Merin's corner of the internet: a paper room you tour one
   stop at a time. Four walls, four seasons, thirteen years of brands,
   sneakers, F1 and AI, told as a newspaper.
 ───────────────────────────────────────────────────────────────────────
```

🔗 **Live:** https://claude.ai/artifact/LK5Yfc1NX2aFZ8x6ZpBoLA (public link, opens in any browser)

![Touring Merin's corner of the internet, one stop per scroll](docs/recordings/scroll-preview.gif)

This is Merin's portfolio: a 3D paper diorama with a newspaper laid over it. Each scroll moves a virtual camera to the next piece of her story on the walls and zooms until it's readable, while real footage and press clippings from that moment pop up beside it. It's a fork of Andrew Woan's open-source **Aimee's Papercraft World** (MIT; credits at the bottom). This README covers what's here, how to run it, how to change it, and how to put it online.

---

## 📑 Contents

```
  1. 🗞️  What you're looking at
  2. 🚀  Run it on your laptop (5 minutes)
  3. 🗂️  Where everything lives
  4. ✏️  Change the words
  5. 🧭  The guided tour: stops, camera and real-world evidence
  6. 🖼️  Change the pictures
  7. 🎨  Change the walls themselves
  8. 🌍  Put it online
  9. 🍴  Make it yours (fork, rename, share)
 10. 🧯  When something breaks
 11. 💖  Credits
```

---

## 1. 🗞️ What you're looking at

| | |
|---|---|
| ![Loading screen](docs/screenshots/00-loading-screen.jpg) | ![Winter wall](docs/screenshots/01-winter.jpg) |
| **Cover.** Four paper panels tear apart when you press *Enter!* | **❄️ Stop 1, the front page.** The camera opens on the title sign. |
| ![Spring wall](docs/screenshots/02-spring.jpg) | ![Summer wall](docs/screenshots/03-summer-jobs.jpg) |
| **🌸 Stop 2, about Merin.** Framed so every line reads; ISRO launch footage pops up beside it. | **☀️ Stop 7, PUMA India.** The camera parks square-on to the PUMA card. Scrolling moves a highlighter down its own lines (Propah Lady, Suede Gully, En Pointe) while the clipping and footage change, and the PUMA mark stands up as a 3D paper badge. |
| ![Fall wall](docs/screenshots/04-fall-ai-launches.jpg) | ![Story reader](docs/screenshots/06-story-reader.jpg) |
| **☀️ Stop 13, launches.** Muse, the Model API, Muse India, with the newsroom post and TV coverage. | **📖 Reader.** Click any clipping to read the full story. |

### 🧭 Every stop of the tour

Each scroll lands on one of these (07 to 09 are three steps on the same PUMA card, so the bar counts 14 sections). The wall piece sits in the free part of the screen, the clipping and the "Real world" card sit beside it.

| | | | |
|---|---|---|---|
| <img src="docs/screenshots/tour/01.jpg" width="200"> | <img src="docs/screenshots/tour/02.jpg" width="200"> | <img src="docs/screenshots/tour/03.jpg" width="200"> | <img src="docs/screenshots/tour/04.jpg" width="200"> |
| **01** Front page | **02** About Merin | **03** Favourite things | **04** Thirteen years |
| <img src="docs/screenshots/tour/05.jpg" width="200"> | <img src="docs/screenshots/tour/06.jpg" width="200"> | <img src="docs/screenshots/tour/07.jpg" width="200"> | <img src="docs/screenshots/tour/08.jpg" width="200"> |
| **05** My work | **06** LOOP, Salzburg | **07** PUMA India, line 1: Propah Lady | **08** PUMA India, line 2: Suede Gully |
| <img src="docs/screenshots/tour/09.jpg" width="200"> | <img src="docs/screenshots/tour/10.jpg" width="200"> | <img src="docs/screenshots/tour/11.jpg" width="200"> | <img src="docs/screenshots/tour/12.jpg" width="200"> |
| **09** PUMA India, line 3: En Pointe | **10** Meta: AI Partnerships | **11** Meta: Client Partner | **12** On the wire |
| <img src="docs/screenshots/tour/13.jpg" width="200"> | <img src="docs/screenshots/tour/14.jpg" width="200"> | <img src="docs/screenshots/tour/15.jpg" width="200"> | <img src="docs/screenshots/tour/16.jpg" width="200"> |
| **13** Launches I'm proud of | **14** Schumi | **15** Classifieds | **16** Reach out |

### 🌀 After the last stop: free roam

![Free roam](docs/screenshots/09-free-roam.jpg)

Scroll past stop 16 and the tour hands you the camera. Circle the room as long as you like, look around, zoom in on anything. Leave it alone for a few seconds and it keeps drifting round by itself. **↺ Take the tour again** (or <kbd>Home</kbd> / <kbd>Esc</kbd>) flies back to stop 1.

![Info broadsheet](docs/screenshots/07-info-broadsheet.jpg)

**ℹ️ Info** (top right) opens a broadsheet with her full career, the big numbers and links.

<p>
  <img src="docs/screenshots/08-mobile-winter.jpg" width="260" alt="Mobile, about Merin">
  <img src="docs/screenshots/08-mobile-summer.jpg" width="260" alt="Mobile, PUMA card">
  <img src="docs/screenshots/10-mobile-free-roam.jpg" width="260" alt="Mobile, free roam">
</p>
<p>
  <img src="docs/screenshots/11-tablet-about.jpg" width="300" alt="Tablet, about Merin">
  <img src="docs/screenshots/11-tablet-schumi.jpg" width="300" alt="Tablet, Schumi">
</p>

📱 On phones and tall tablets the screen stacks: the wall on top, the real-world card under it, then the story. Swipe up or down to move one stop. In free roam, drag sideways to circle the room, up and down to tilt, and pinch to zoom.

🎬 Recordings: [`docs/recordings/scroll-desktop.mp4`](docs/recordings/scroll-desktop.mp4) (all 16 stops, then free roam) and [`docs/recordings/scroll-mobile.mp4`](docs/recordings/scroll-mobile.mp4) (phone: the first half of the tour, the last stop, then free roam).

**What's on top of the original world:**

- 🧱 **Repainted walls.** The baked textures now tell Merin's story. Old 3D lettering from the original is removed when the page loads.
- 🧭 **A guided camera.** 16 stops, one per readable piece on the walls. One wheel flick, swipe, arrow key or click on the bar at the bottom moves exactly one stop. The camera glides along the room's original path and parks square-on in front of the piece, sized for whatever screen you're on.
- 🌀 **Free roam at the end.** Past the last stop you drive: scroll to circle the room, drag to look around, pinch or ⌘/Ctrl + scroll to zoom. It drifts on when you let go.
- 🎥 **A camera that behaves.** It never doubles back. The stops follow the walk round the room (LOOP, PUMA, AI Partnerships, Client Partner, then the wire wall from wide to close). The three PUMA lines are one stop with three steps: the camera stays on the card, drifts a few centimetres toward each line and leans a little closer each time, with no new glide. Trips round the room still ease back from the walls mid-glide. While you read, it dollies in a few percent, sways a hair like a handheld shot, banks into turns, and the lens opens a touch during big moves.
- 🖍️ **Everything on the cards themselves.** No pop-up overlays: the job cards (LOOP, PUMA, AI Partnerships, Client Partner) are framed big enough to read, and on PUMA a highlighter stroke draws across the line the story is about, multiplied onto the paper like real ink so the letters stay dark. The old portfolio's emblems (a coffee-shop logo, a design-tool logo, a crest) and its leftover lettering were taken off the cards. The clippings still write themselves word by word.
- 🏷️ **The right logos.** Each company's own mark (PUMA, Meta, EY, Red Bull, Ferrari, Mercedes-Benz, BMW, Formula 1, ISRO, fal) stands up as a round cut-paper badge in the 3D room beside the piece it belongs to (`StopProps.jsx`, files in `public/logos/`), and next to the source name on the Real world card. LOOP New Media has no official logo to use, so it's set as plain type.
- 🎊 **Small delights.** A soft vignette, paper confetti when free roam begins, and a tape that wiggles on every clipping.
- 🎞️ **Real-world evidence.** At each stop a taped "Real world" card hinges up and cycles through short muted clips from the official films (PUMA, Red Bull Racing, Meta, fal, F1) and screenshots of the news and launch pages. Click it to open the source.
- 📰 **The newspaper layer.** One torn clipping per stop, with highlighter on the key facts. There's also a story reader, an **AI Wire** ticker along the top, and the Info broadsheet.
- 🎨 **Illustrations.** The pictures in `public/news/` were made with Nano Banana 3 on Sloosh, in the same papercraft style as the room.

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 2. 🚀 Run it on your laptop (5 minutes)

**You need:** [Node.js](https://nodejs.org) 20 or newer (the LTS download is fine) and Git. Check with `node -v`.

```bash
git clone https://github.com/saitec/merin-papercraft-private.git
cd merin-papercraft-private
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173), press **Enter!**, and scroll (or use the arrow keys). 🎉

`npm run dev` reloads the page as you save files, so leave it running while you edit. Because it starts with `--host`, it also prints a network address you can open on your phone (same Wi-Fi) to test the mobile layout.

| Command | What it does |
|---|---|
| `npm run dev` | 🛠️ Local preview with live reload |
| `npm run build` | 📦 Production build into `dist/`, for any static host |
| `npm run preview` | 👀 Serves `dist/` so you can check the build |
| `npm run build:artifact` | 🤖 Build for a Claude artifact into `dist-artifact/` (see §8) |
| `npm run lint` | 🧹 Checks the code for mistakes |

> 💡 The 3D runs on WebGL, so use a normal desktop browser (Chrome, Safari, Edge, Firefox). Some built-in preview panes in editors can't do WebGL and will show a blank page.

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 3. 🗂️ Where everything lives

```
merin-papercraft-private/
├── 📝 src/content/merin.js          ← ALL the words: clippings, ticker, career, numbers
├── 🧭 src/content/tour.js           ← the 16 stops: what the camera frames + evidence per stop
├── 🎞️ public/evidence/              ← real-world clips (.mp4 + _poster.webp) and page screenshots
├── 🏷️ public/logos/                 ← the brands' own marks (.webp): puma, meta, ey, redbull, ferrari, mercedes, bmw, f1, isro, fal
├── 🖼️ public/news/                  ← newspaper illustrations (.webp)
├── 🧱 public/textures/              ← the painted walls (baked from Blender, .webp)
├── 🧊 public/models/                ← the 3D room and characters (.glb, Draco-compressed)
├── src/
│   ├── App.jsx                      ← puts the page together
│   ├── store/useTourStore.js        ← which stop you're on
│   ├── components/
│   │   ├── NewsLayer/               ← 📰 clippings, reader, ticker, masthead, Evidence.jsx card, Confetti.jsx
│   │   ├── TourNav/                 ← 🧭 the stop bar + wheel / swipe / keyboard stepping
│   │   ├── InfoPanel/               ← ℹ️ the broadsheet behind the Info button
│   │   ├── LoadingScreen/           ← the tear-apart cover
│   │   └── Border/, Buttons/
│   └── Experience/
│       ├── Scene.jsx                ← which 3D models are in the room
│       ├── components/              ← CustomCamera.jsx (the guided camera), StopProps.jsx (3D logo badges), animations
│       ├── models/                  ← one React component per .glb
│       └── utils/
│           ├── layout.js            ← where the wall, clipping and evidence card sit per screen size
│           ├── stripLetters.js      ← removes the original 3D lettering
│           ├── modelUrl.js          ← where each model loads from
│           ├── draco.js             ← local Draco decoder (no CDN)
│           └── dataUrlFetch.js      ← lets models load inside a Claude artifact
├── scripts/
│   ├── build-artifact.mjs           ← 🤖 one-command build for Claude artifacts
│   ├── models-to-text.mjs           ← .glb → .json + .b64.txt
│   └── process_models.js            ← original: .glb → React components
├── Blender Files and Addon/         ← original Blender scenes (materials removed)
└── docs/                            ← 📸 screenshots and 🎬 recordings
```

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 4. ✏️ Change the words

Almost every word you see lives in **`src/content/merin.js`**. Save the file and the page updates.

### 📰 A clipping

Each clipping in `CLIPPINGS` looks like this:

```js
{
  id: "isro",                         // any unique name; a stop in tour.js points at it
  img: "./news/bengaluru.webp",       // shown in the reader; leave out for a text-only story
  folio: "City, p.2",                 // the small section label
  headline: "Bengaluru engineer's first orbit: ISRO",
  dek: "She interned at *ISRO in 2009*, building databases.",  // *stars* = highlighter
  body: "The longer text shown in the reader when you click.",
},
```

- 🖍️ Wrap words in `*stars*` to highlight them in yellow.
- 📍 **Which clipping shows where** is set in `src/content/tour.js`: each stop's `clip` is a clipping `id` (see §5). The `chapter` and `side` fields in older clippings are no longer used.
- 📋 For a list instead of a picture (like "In this edition"), use `list: ["…", "…"]`.

### 📡 The ticker, career and numbers

- `WIRE`: the headlines in the AI Wire ticker along the top.
- `CAREER`: rows of `[years, role, company]` in the Info broadsheet.
- `NUMBERS`: the big figures in the broadsheet, `[number, label]`.
- `DATELINE`: the line under the masthead.
- `LINKEDIN`: where the "Write to Merin" buttons go.

### 🏷️ Title, tab and sharing preview

- Browser tab title and link preview text: `index.html` (`<title>`, `og:description`).
- Link preview image: `public/media/og-image.webp` (1200×630 works well).
- Cover title: `src/components/LoadingScreen/LoadingScreen.jsx`.
- The title on the front sign is painted into the texture `public/textures/Scene_1_Winter_2.webp` (the 3D letters from the original are hidden).

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 5. 🧭 The guided tour: stops, camera and real-world evidence

Everything about the walk lives in **`src/content/tour.js`**, one entry per stop, in walking order:

```js
{
  id: "gully",
  label: "PUMA: Suede Gully",          // shown in the bar at the bottom
  p: 0.5,                              // where on the room's camera loop this is (0..1);
                                       //   the season colours and walking characters follow it
  group: "puma",                       // stops that share one card: the camera stays put and
                                       //   the bar counts them as one section
  focus: {
    c: [-4.73, 0.85, 9.86],            // centre of the wall piece, in 3D world units
    n: [0.388, 0, -0.922],             // optional: which way the piece faces (default: the room's middle)
    w: 2.9, h: 1.45,                   // its width and height: the camera zooms to fit these
    pitch: 10,                         // degrees of looking down (low job cards look better from above)
    shift: [-0.03, -0.015],            // optional: drift along the card toward this step's line
  },
  mark: [-1.31, -0.11, -0.05, 0.105],  // optional: highlighter on the card, [left, right, up, height]
                                       //   in world units from the centre, along the card
  logos: ["puma"],                     // official marks from public/logos/<name>.webp -> 3D paper badges
                                       //   (in a group, put them on the first step only)
  clip: "gully",                       // which clipping from merin.js prints beside it
  media: [                             // the "Real world" card, cycled every ~5.6 s
    { type: "video", src: "./evidence/gully_bmx.mp4",
      caption: "PUMA India's Suede Gully film, 2017", source: "PUMA",
      href: "https://www.youtube.com/watch?v=6Twmltjg5Ks&t=64s" },
    { type: "image", src: "./evidence/gully_cannes.webp",
      caption: "Suede Gully on the Cannes Lions 2018 shortlist", source: "exchange4media",
      href: "https://www.exchange4media.com/…" },
  ],
}
```

```
   wheel / swipe / ← → ↑ ↓ / bar        useTourStore.index         CustomCamera.jsx
  ───────────────────────────────▶  ─────────────────────▶  glide along the loop, pull back,
   (TourNav: one step per gesture)   (+ readerOpen, arrived)   park square-on, fit to the stage
                                                │
                                                ▼
                         NewsLayer: clipping for the stop + Evidence card (after arrival)
```

**🎥 How the zoom works for every screen.** `src/Experience/utils/layout.js` splits the screen into a *stage* (where the wall goes) and the overlay. On wide screens the stage is the left part and the clipping and evidence card share a right column; on phones and portrait tablets it's stacked (stage, then evidence, then clipping). The camera works out how far back to stand so the piece's `w × h` fills about 86 % of the stage, then shifts the picture with `setViewOffset` so the piece sits in the middle of the stage, not behind the clipping. Resize the window and it refits.

**➕ Add or move a stop.**

1. Copy a stop in `tour.js` and change `id`, `label`, `clip`.
2. Find the piece's centre: run `npm run dev`, open the browser console and use the dev-only helper, `__probe.go(3)` (jump to stop 4) then `__probe.pick(0.4, 0.5)` → `{ p: [x, y, z] }` for whatever is at 40 % across, 50 % down the screen. Use that as `c`.
3. Set `w` and `h` a little larger than the piece (in the same units: a job card is about 3 × 1.5) and pick `p` from the nearest stop so the season matches.
4. Check it at a desktop size and a phone size in the browser's device toolbar.

**🌀 Free roam.** Stepping forward from the last stop sets `free: true` in `useTourStore` instead of wrapping to stop 1. While it's on:

| Input | Desktop | Phone / tablet |
|---|---|---|
| Circle the room | scroll wheel / two-finger scroll, ← → ↑ ↓, Space | drag sideways |
| Look around | drag | drag up / down tilts |
| Zoom | pinch on a trackpad, ⌘/Ctrl + scroll, <kbd>+</kbd> <kbd>-</kbd> | pinch |
| Back to the tour | **↺ Take the tour again**, <kbd>Home</kbd>, <kbd>Esc</kbd>, or the arrows on the bar | the button or the bar |

The code is the `free roam` block in `CustomCamera.jsx`: it moves along the same camera loop as the tour (so the seasons and walking characters keep up), turns the view by `yaw`/`pitch`, zooms by narrowing the lens, and eases every value so it feels like paper on a turntable. Tune the feel there: `0.00016` is scroll speed, `0.004` drag speed, `0.012` the idle drift, and `0.7`–`3.2` the zoom range. The tips strip is `.free-hint` in `TourNav`.

**🎞️ Add real-world evidence.**

- Clips: 3 to 5 seconds, muted, 640×360 H.264 MP4 around 150–400 KB, plus a first-frame `name_poster.webp` (shown while the video loads). With ffmpeg:

  ```bash
  ffmpeg -ss 12 -t 4.2 -i film.mp4 -vf "crop='min(iw,ih*16/9)':'min(ih,iw*9/16)',scale=640:360,fps=25" \
    -an -c:v libx264 -crf 28 -pix_fmt yuv420p -movflags +faststart public/evidence/name.mp4
  ffmpeg -ss 0.4 -i public/evidence/name.mp4 -frames:v 1 -quality 72 public/evidence/name_poster.webp
  ```

- Screenshots: crop to 16:9 (960×540 WebP is plenty).
- Use footage from the brand's own channel or the outlet's own page, keep `href` pointing at the original, and keep clips short: they illustrate a moment, they don't re-post a film.
- A stop with `media: []` simply has no card.

**🔎 Before sharing, double-check these against her own records.** The walls and clippings came from her profile, and public sources don't fully confirm three of them: coverage of the Muse India launch says "nearly 20" partners (the wall says 19); no public source was found for En Pointe's "+52% sales"; and Meta's developer site calls the Meta Model API a public preview, while one clipping and the AI Wire say "generally available".

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 6. 🖼️ Change the pictures

The clipping illustrations are plain images in `public/news/`. To swap one:

1. 🎨 Make an image about 1600×1000 (landscape). The house style is a **paper diorama**: cut cardstock, layered paper shapes, soft light, small paper figures. Any image tool works. These were made with Nano Banana 3 on Sloosh, prompted as *"papercraft diorama of …, layered cut paper, matte cardstock, soft studio light, miniature scale"*.
2. 🗜️ Save it as **WebP** at quality ~80 (Squoosh.app does this in the browser) so the page stays fast.
3. 📂 Put it in `public/news/` and point the clipping's `img` at it, for example `img: "./news/my-photo.webp"`.

> ✅ Always use JPEG, PNG, GIF or WebP. Other formats (AVIF, HEIC) won't load everywhere, and Claude artifacts can't share them publicly.

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 7. 🎨 Change the walls themselves

The room's walls are **baked textures**: paintings wrapped onto the 3D model, in `public/textures/*.webp`. Each season has a few:

| Season | Files |
|---|---|
| ❄️ Winter | `Scene_1_Winter_1-4.webp` |
| 🌸 Spring | `Scene_2_Spring_1-4.webp` |
| ☀️ Summer | `Scene_3_Summer_1-4.webp` |
| 🍂 Fall | `Scene_4_Fall_1-3.webp` |
| 🧒 Characters | `Moving_Characters_1.webp` |

**To repaint text on a wall:**

1. Open the texture in an image editor (Photoshop, Krita, Photopea). You'll see the wall's surfaces laid out flat.
2. Paint over the old text with the paper colour around it, then write the new text in the same spot. Keep the size and edges the same: the image must stay exactly the same size in pixels.
3. Export as WebP and replace the file. Refresh the page.

**⚠️ The 3D-letter catch.** Some text in the original room was built as actual 3D letter shapes, not paint. Repainting the texture doesn't remove those. `src/Experience/utils/stripLetters.js` removes them when the page loads (`stripDarkLetters`, with `labelBox` to limit it to an area). If old letters still show through after a repaint, that's where to look. For bigger changes (moving objects, new shapes), open the files in `Blender Files and Addon/`, export a new `.glb` into `raw_assets/`, and run `npm run gen:models`.

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 8. 🌍 Put it online

The site is a static folder after `npm run build`, so any static host works. Asset paths are relative (`base: './'` in `vite.config.js`), so it also works from a sub-folder.

### ▲ Vercel or Netlify (easiest, free)

1. Sign in with GitHub, choose **New project**, and pick this repository.
2. Build command `npm run build`, output folder `dist`.
3. Deploy. Every push to `main` updates the site, and you can attach your own domain in the dashboard. 🌐

### 🐙 GitHub Pages

Pages on a private repository needs a paid GitHub plan. On a public fork: **Settings → Pages → Source: GitHub Actions**, then use the *Static HTML* or *Vite* workflow GitHub suggests, with `npm ci && npm run build` and the `dist` folder.

### 🤖 As a Claude artifact (how the live link above is hosted)

A Claude artifact can be shared publicly with one link and no hosting account. Its rules are stricter: no `.glb` or `.wasm` files, no embedded binary data, and images only as JPEG, PNG, GIF or WebP. So there's a special build:

```bash
npm run build:artifact
```

It builds the site and turns each `.glb` model into a `.json` file plus a `.b64.txt` file of mesh data, which `dataUrlFetch.js` turns back into bytes in the browser. It then removes the files an artifact can't serve and checks everything that's left. When it prints **✓ ready**, ask Claude (Claude Code with the artifacts connector) to *"publish dist-artifact/ as the files of my artifact"*. Then turn on **Share → Anyone with the link**.

If Share ever says a file "couldn't be reviewed for public sharing", it's almost always an image or data format from the list above. The build's check step names the file.

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 9. 🍴 Make it yours

- 🍴 **Fork it:** the **Fork** button at the top of this page makes your own copy under your account. Your changes stay yours, and you can still pull updates from here.
- 🔒 **Private vs public:** this repo is private. To show the code off, make a public copy, or change **Settings → General → Danger zone → Change visibility**.
- 🏷️ **Rename:** Settings → General → Repository name. Links to the old name keep working.
- 👥 **Invite collaborators:** Settings → Collaborators → Add people.
- 🧭 **Ideas for next:** a 🔊 sound toggle with paper rustles; hover wobble on the clippings; a 🗓️ "latest" clipping you update each month; a short ✍️ case study per job in the reader; your own domain.

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 10. 🧯 When something breaks

| 😵 Symptom | 🩹 Fix |
|---|---|
| Blank white page | Open the browser console (⌥⌘J / Ctrl+Shift+J). A red error names the file. Often a missing comma in `merin.js`. |
| `npm install` fails | Update Node to 20+, delete `node_modules` and `package-lock.json`, run `npm install` again. |
| 3D room never appears | The browser has WebGL off, or it's an embedded preview pane. Try desktop Chrome. |
| New image doesn't show | Check the path starts with `./news/` and the file name matches exactly, capitals included. |
| Old 3D lettering shows on a repainted wall | See §7: it's geometry, handled in `stripLetters.js`. |
| A stop frames the wrong spot or cuts the piece off | Re-measure its `focus.c` with `__probe.pick` (§5) and make `w`/`h` a bit bigger. |
| A real-world card stays blank | Check the file name in `tour.js` matches `public/evidence/`, and that the `_poster.webp` exists. |
| Artifact share warning | Run `npm run build:artifact`; its check names the file. Use WebP/PNG/JPEG only. |
| Page feels slow | Keep new images under ~300 KB as WebP; textures are the biggest files. |

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 11. 💖 Credits

- 🧱 **The world:** [Aimee's Papercraft World](https://github.com/andrewwoan/aimee-xus-papercraft-world) by **Andrew Woan**, MIT licensed ([live](https://aimees-papercraft-world.com/), [tutorial](https://youtu.be/AD01pTr3gvw), FWA of the day). The scene, camera path, characters, loading screen and Blender files are his work. Thank you! 🙏
- 🧩 Built with [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/), [drei](https://github.com/pmndrs/drei), [GSAP](https://gsap.com/), [Vite](https://vite.dev/), [glTF Transform](https://gltf-transform.dev/).
- 🔤 Fonts: Slime Box (original), [Playfair Display](https://fonts.google.com/specimen/Playfair+Display), [Lora](https://fonts.google.com/specimen/Lora), [UnifrakturMaguntia](https://fonts.google.com/specimen/UnifrakturMaguntia).
- 🖼️ Illustrations: generated with Nano Banana 3 on Sloosh.
- 🏷️ **Logos** are each company's own marks, from [Simple Icons](https://simpleicons.org/), Wikimedia Commons (EY) and fal.ai's site, used only to say where Merin worked. The trademarks belong to PUMA, Meta, EY, Red Bull, Ferrari, Mercedes-Benz, BMW, Formula 1, ISRO and fal. Swap or remove any in `public/logos/`.
- 🎞️ Real-world clips and screenshots belong to their owners (PUMA, Red Bull Racing, Meta, fal, FORMULA 1, euronews/DD, TV9 Bharatvarsh, BucketListly, exchange4media, The Drum, afaqs!, Digitas, Business Today). Each card links to its source.

<details>
<summary>📜 Original credits from Andrew Woan's repo</summary>

- [Paper Material](https://superhivemarket.com/products/crafty-asset-pack)
- [Slime Box Font](https://www.fontspace.com/slime-box-font-f29820)
- [Chibi Anime Facial Expression References](https://www.animeoutline.com/chibi-anime-facial-expressions-drawing-tutorial/)
- [Deer reference image](https://feelincrafty.wordpress.com/wp-content/uploads/2011/11/winterpapercut-finished3.jpg)
- [Winter Inspiration](https://www.amazon.com/Laeacco-Christmas-Grassland-Paper-Cut-Background/dp/B07J57237R?th=1)
- [Joshua's World Inspiration](https://www.awwwards.com/sites/joshuas-world)
- [Bilal Show Inspiration](https://bilal.show/)
- [Stick idea](https://x.com/mesqme)
- [Cabin smoke Inspiration](https://www.pinterest.com/pin/521502831860325373/)
- [Dragon is dragonair From Pokemon](https://www.pokemon.com/us/pokedex/dragonair)
- [Slime is from Genshin Impact](https://genshin-impact.fandom.com/wiki/Hydro_Slime)
- [Guoba is from Genshin Impact](https://wiki.hoyolab.com/pc/genshin/entry/2552?lang=en-us)
- [Austin, Texas Image is from MJ Tangonan](https://unsplash.com/photos/river-near-buildings-during-daytime-wKfTNWaDYgs)
- [San Fransico, California Image is from Maarten van den Heuvel](https://unsplash.com/photos/golden-gate-bridge-during-daytime-gZXx8lKAb7Y)
- [Boston, Massachusetts Image is from Jimmy Woo](https://unsplash.com/photos/a-view-of-a-city-from-across-the-water-SUMtPksZXBE)
- [Shanghai, China Image is from evening_tao](https://www.freepik.com/free-photo/shanghai-skyline-sunny-day-china_1175772.htm)
- [Sentrie for the Blender Tip](https://github.com/sen-trie)
- [Kqnzy for the Blender Tip](https://github.com/Kqnzy)
- The Blender files have their materials removed, as the paper material isn't licensed for redistribution.

</details>

```
 ═══════════════════════════════════════════════════════════════════════
   ✂  Cut along the dotted line. Fold. Scroll. Say hello.   ✂
 ═══════════════════════════════════════════════════════════════════════
```
