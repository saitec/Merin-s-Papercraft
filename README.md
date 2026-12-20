# 📰 The Merin Times ✂️ Merin Mandanna's Papercraft World

```
 ═══════════════════════════════════════════════════════════════════════
   T H E   M E R I N   T I M E S          Bengaluru edition · Est. 2026
 ═══════════════════════════════════════════════════════════════════════
   A paper room you scroll through. Four walls, four seasons, thirteen
   years of brands, sneakers, Formula 1 and AI, told as a newspaper.
 ───────────────────────────────────────────────────────────────────────
```

🔗 **Live:** https://claude.ai/artifact/LK5Yfc1NX2aFZ8x6ZpBoLA (public link, opens in any browser)

![Scrolling through the paper world](docs/recordings/scroll-preview.gif)

This is Merin's portfolio: a 3D paper diorama you scroll around, with a newspaper laid over it. It's a fork of Andrew Woan's open-source **Aimee's Papercraft World** (MIT; credits at the bottom). This README covers what's here, how to run it, how to change it, and how to put it online.

---

## 📑 Contents

```
  1. 🗞️  What you're looking at
  2. 🚀  Run it on your laptop (5 minutes)
  3. 🗂️  Where everything lives
  4. ✏️  Change the words
  5. 🖼️  Change the pictures
  6. 🎨  Change the walls themselves
  7. 🌍  Put it online
  8. 🍴  Make it yours (fork, rename, share)
  9. 🧯  When something breaks
 10. 💖  Credits
```

---

## 1. 🗞️ What you're looking at

| | |
|---|---|
| ![Loading screen](docs/screenshots/00-loading-screen.jpg) | ![Winter wall](docs/screenshots/01-winter.jpg) |
| **Cover.** Four paper panels tear apart when you press *Enter!* | **❄️ Winter, the front page.** Where it starts: Bengaluru, ISRO, EY. |
| ![Spring wall](docs/screenshots/02-spring.jpg) | ![Summer wall](docs/screenshots/03-summer-jobs.jpg) |
| **🌸 Spring, about Merin.** The about-me wall, LOOP Salzburg, travel. | **☀️ Summer, the work.** Job cards rise out of the sand: Meta, PUMA, LOOP. |
| ![Fall wall](docs/screenshots/04-fall-ai-launches.jpg) | ![Story reader](docs/screenshots/06-story-reader.jpg) |
| **🍂 Fall, say hello.** Contact wall, AI Wire, classifieds. | **📖 Reader.** Click any clipping to read the full story. |

![Info broadsheet](docs/screenshots/07-info-broadsheet.jpg)

**ℹ️ Info** (top right) opens a broadsheet with her full career, the big numbers and links.

<p>
  <img src="docs/screenshots/08-mobile-winter.jpg" width="260" alt="Mobile, winter">
  <img src="docs/screenshots/08-mobile-summer.jpg" width="260" alt="Mobile, summer">
</p>

📱 It works on phones too: swipe to move. The clippings sit side by side under the scene.

🎬 Recordings: [`docs/recordings/scroll-desktop.mp4`](docs/recordings/scroll-desktop.mp4) and [`docs/recordings/scroll-mobile.mp4`](docs/recordings/scroll-mobile.mp4).

**What's on top of the original world:**

- 🧱 **Repainted walls.** The baked textures now tell Merin's story. Old 3D lettering from the original is removed when the page loads.
- 📰 **The newspaper layer.** Torn clippings hinge up chapter by chapter as you scroll, with highlighter on the key facts. There's also a story reader, an **AI Wire** ticker along the top, and the Info broadsheet.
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

Open the address it prints (usually http://localhost:5173), press **Enter!**, and scroll. 🎉

`npm run dev` reloads the page as you save files, so leave it running while you edit. Because it starts with `--host`, it also prints a network address you can open on your phone (same Wi-Fi) to test the mobile layout.

| Command | What it does |
|---|---|
| `npm run dev` | 🛠️ Local preview with live reload |
| `npm run build` | 📦 Production build into `dist/`, for any static host |
| `npm run preview` | 👀 Serves `dist/` so you can check the build |
| `npm run build:artifact` | 🤖 Build for a Claude artifact into `dist-artifact/` (see §7) |
| `npm run lint` | 🧹 Checks the code for mistakes |

> 💡 The 3D runs on WebGL, so use a normal desktop browser (Chrome, Safari, Edge, Firefox). Some built-in preview panes in editors can't do WebGL and will show a blank page.

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 3. 🗂️ Where everything lives

```
merin-papercraft-private/
├── 📝 src/content/merin.js          ← ALL the words: clippings, ticker, career, numbers
├── 🖼️ public/news/                  ← newspaper illustrations (.webp)
├── 🧱 public/textures/              ← the painted walls (baked from Blender, .webp)
├── 🧊 public/models/                ← the 3D room and characters (.glb, Draco-compressed)
├── src/
│   ├── App.jsx                      ← puts the page together
│   ├── components/
│   │   ├── NewsLayer/               ← 📰 clippings, reader, AI Wire ticker, masthead
│   │   ├── InfoPanel/               ← ℹ️ the broadsheet behind the Info button
│   │   ├── LoadingScreen/           ← the tear-apart cover
│   │   └── ZoomSlider/, Border/, Buttons/
│   └── Experience/
│       ├── Scene.jsx                ← which 3D models are in the room
│       ├── components/              ← camera path and animations
│       ├── models/                  ← one React component per .glb
│       └── utils/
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
  id: "isro",                         // any unique name
  chapter: 1,                         // which part of the walk it appears in (0-7)
  side: "L",                          // "L" = top left, "R" = bottom right
  img: "./news/bengaluru.webp",       // leave out for a text-only story
  folio: "City, p.2",                 // the small section label
  headline: "Bengaluru engineer's first orbit: ISRO",
  dek: "She interned at *ISRO in 2009*, building databases.",  // *stars* = highlighter
  body: "The longer text shown in the reader when you click.",
},
```

- 🖍️ Wrap words in `*stars*` to highlight them in yellow.
- 📍 **Chapters** follow the camera around the room. `CHAPTERS` holds where each one starts (0 = start, 1 = end of the walk). Give each chapter one `L` and one `R` clipping.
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

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 5. 🖼️ Change the pictures

The clipping illustrations are plain images in `public/news/`. To swap one:

1. 🎨 Make an image about 1600×1000 (landscape). The house style is a **paper diorama**: cut cardstock, layered paper shapes, soft light, small paper figures. Any image tool works. These were made with Nano Banana 3 on Sloosh, prompted as *"papercraft diorama of …, layered cut paper, matte cardstock, soft studio light, miniature scale"*.
2. 🗜️ Save it as **WebP** at quality ~80 (Squoosh.app does this in the browser) so the page stays fast.
3. 📂 Put it in `public/news/` and point the clipping's `img` at it, for example `img: "./news/my-photo.webp"`.

> ✅ Always use JPEG, PNG, GIF or WebP. Other formats (AVIF, HEIC) won't load everywhere, and Claude artifacts can't share them publicly.

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 6. 🎨 Change the walls themselves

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

## 7. 🌍 Put it online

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

## 8. 🍴 Make it yours

- 🍴 **Fork it:** the **Fork** button at the top of this page makes your own copy under your account. Your changes stay yours, and you can still pull updates from here.
- 🔒 **Private vs public:** this repo is private. To show the code off, make a public copy, or change **Settings → General → Danger zone → Change visibility**.
- 🏷️ **Rename:** Settings → General → Repository name. Links to the old name keep working.
- 👥 **Invite collaborators:** Settings → Collaborators → Add people.
- 🧭 **Ideas for next:** a 🔊 sound toggle with paper rustles; hover wobble on the clippings; a 🗓️ "latest" clipping you update each month; a short ✍️ case study per job in the reader; your own domain.

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 9. 🧯 When something breaks

| 😵 Symptom | 🩹 Fix |
|---|---|
| Blank white page | Open the browser console (⌥⌘J / Ctrl+Shift+J). A red error names the file. Often a missing comma in `merin.js`. |
| `npm install` fails | Update Node to 20+, delete `node_modules` and `package-lock.json`, run `npm install` again. |
| 3D room never appears | The browser has WebGL off, or it's an embedded preview pane. Try desktop Chrome. |
| New image doesn't show | Check the path starts with `./news/` and the file name matches exactly, capitals included. |
| Old 3D lettering shows on a repainted wall | See §6: it's geometry, handled in `stripLetters.js`. |
| Artifact share warning | Run `npm run build:artifact`; its check names the file. Use WebP/PNG/JPEG only. |
| Page feels slow | Keep new images under ~300 KB as WebP; textures are the biggest files. |

```
 ─────────────────────────────────── ✂ ───────────────────────────────────
```

## 10. 💖 Credits

- 🧱 **The world:** [Aimee's Papercraft World](https://github.com/andrewwoan/aimee-xus-papercraft-world) by **Andrew Woan**, MIT licensed ([live](https://aimees-papercraft-world.com/), [tutorial](https://youtu.be/AD01pTr3gvw), FWA of the day). The scene, camera path, characters, loading screen and Blender files are his work. Thank you! 🙏
- 🧩 Built with [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/), [drei](https://github.com/pmndrs/drei), [GSAP](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/), [Vite](https://vite.dev/), [glTF Transform](https://gltf-transform.dev/).
- 🔤 Fonts: Slime Box (original), [Playfair Display](https://fonts.google.com/specimen/Playfair+Display), [Lora](https://fonts.google.com/specimen/Lora), [UnifrakturMaguntia](https://fonts.google.com/specimen/UnifrakturMaguntia).
- 🖼️ Illustrations: generated with Nano Banana 3 on Sloosh.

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
