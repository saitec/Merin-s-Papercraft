// The guided tour: one stop per readable piece on the walls, in the order you walk the room.
//
//   p      where on the original camera loop this stop sits (0..1). Seasons, the walking
//          characters and the Info panel colour all follow it.
//   focus  the wall piece to frame: its centre in world space, its width and height in world
//          units, and how far to look down at it (pitch, degrees). The camera works out its
//          distance for every screen size so the piece fills the free "stage" area.
//          null = the wide establishing shot from the original camera path.
//   clip   which clipping from merin.js to print beside it.
//   sticky the wall's job card re-set big and crisp, pops up over it (tone = its colour);
//          `active` highlights one line, so three stops can share one card
//   logos  official marks shown as 3D paper stickers on the wall (public/logos)
//   media  real-world receipts that pop up while you read: short muted b-roll from the
//          official films, or screenshots of the news and launch pages. `href` is the source.

const YT = (id, t) => `https://www.youtube.com/watch?v=${id}&t=${Math.floor(t)}s`;

export const STOPS = [
  {
    id: "front",
    label: "Front page",
    p: 0.167,
    focus: { c: [5.91, 4.68, -11.14], w: 2.6, h: 1.3, pitch: 3 },
    clip: "extra",
    media: [],
  },
  {
    id: "about",
    label: "About Merin",
    p: 0.333,
    focus: { c: [13.34, 4.44, 2.48], w: 4.2, h: 2.4, pitch: 2 },
    logos: ["isro"],
    clip: "isro",
    media: [
      {
        type: "video",
        src: "./evidence/isro_launch.mp4",
        caption: "ISRO's PSLV lifting off from Sriharikota",
        source: "euronews",
        href: YT("E0ps9C1tJ_w", 1),
      },
    ],
  },
  {
    id: "favs",
    label: "Favourite things",
    p: 0.333,
    focus: { c: [13.37, 2.37, 2.32], w: 3.6, h: 1.9, pitch: 4 },
    clip: "travel",
    media: [
      { type: "video", src: "./evidence/laos_1.mp4", caption: "Laos: rice terraces and river towns", source: "BucketListly", href: YT("O61x3vre_fA", 60) },
      { type: "video", src: "./evidence/laos_2.mp4", caption: "Laos: hills in the morning mist", source: "BucketListly", href: YT("O61x3vre_fA", 96) },
    ],
  },
  {
    id: "years",
    label: "Thirteen years",
    p: 0.361,
    focus: { c: [4.54, 3.63, 13.38], w: 4.2, h: 2.1, pitch: 2 },
    logos: ["ey"],
    clip: "ey",
    media: [],
  },
  {
    id: "mywork",
    label: "My work",
    p: 0.444,
    focus: { c: [-2.83, 4.56, 13.88], w: 6.4, h: 3.4, pitch: 2 },
    logos: ["ey", "puma", "meta"],
    clip: "index",
    media: [],
  },
  {
    id: "loop",
    label: "LOOP, Salzburg",
    p: 0.5,
    focus: { c: [-1.95, 0.41, 9.98], w: 3.1, h: 1.42, pitch: 12 },
    sticky: {
      tone: "green",
      title: "LOOP New Media",
      dates: "Apr 2016 - Aug 2017",
      lines: [
        "Social for PUMA Motorsport with Ferrari, Mercedes, Red Bull Racing & BMW F1 + DTM teams",
        "Content for Red Bull Media House, Salzburg (Austria)",
      ],
    },
    logos: ["redbull", "ferrari", "mercedes", "bmw"],
    clip: "loop",
    media: [
      { type: "video", src: "./evidence/loop_rb_car.mp4", caption: "PUMA × Red Bull Racing reveal their 2016 F1 look", source: "PUMA", href: YT("N1MwmMj3n2U", 57) },
      { type: "video", src: "./evidence/loop_rb_suit.mp4", caption: "PUMA on the 2016 Red Bull Racing kit", source: "PUMA", href: YT("N1MwmMj3n2U", 63) },
    ],
  },
  {
    id: "propah",
    label: "PUMA: Propah Lady",
    p: 0.5,
    focus: { c: [-4.70, 0.88, 9.87], w: 3.3, h: 1.62, pitch: 12 },
    sticky: {
      tone: "pink",
      title: "PUMA India",
      dates: "2014 - 2021",
      lines: ["Propah Lady: award winner", "Suede Gully: Cannes list", "En Pointe: +52% sales"],
      active: 0,
    },
    logos: ["puma"],
    clip: "propah",
    media: [
      { type: "video", src: "./evidence/propah_1.mp4", caption: "PUMA's Propah Lady film", source: "PUMA", href: YT("xoVhnuCzHdA", 3) },
      { type: "image", src: "./evidence/propah_ytworks.webp", caption: "YouTube Works Awards India 2021 winners", source: "afaqs!", href: "https://www.afaqs.com/news/advertising/winners-of-youtube-works-awards-india-2021-announced" },
      { type: "video", src: "./evidence/propah_2.mp4", caption: "Propah Lady: women who show up and play hard", source: "PUMA", href: YT("xoVhnuCzHdA", 85) },
      { type: "image", src: "./evidence/propah_digitas.webp", caption: "The campaign, as its agency tells it", source: "Digitas India", href: "https://www.digitas.com/en-in/work/puma-india-propah-lady" },
    ],
  },
  {
    id: "gully",
    label: "PUMA: Suede Gully",
    p: 0.5,
    focus: { c: [-4.70, 0.88, 9.87], w: 2.95, h: 1.44, pitch: 12 },
    sticky: {
      tone: "pink",
      title: "PUMA India",
      dates: "2014 - 2021",
      lines: ["Propah Lady: award winner", "Suede Gully: Cannes list", "En Pointe: +52% sales"],
      active: 1,
    },
    logos: ["puma"],
    clip: "gully",
    media: [
      { type: "video", src: "./evidence/gully_bmx.mp4", caption: "PUMA India's Suede Gully film, 2017", source: "PUMA", href: YT("6Twmltjg5Ks", 64) },
      { type: "image", src: "./evidence/gully_cannes.webp", caption: "Suede Gully on the Cannes Lions 2018 shortlist", source: "exchange4media", href: "https://www.exchange4media.com/cannes-lions-news/cannes-lions-2018-ddb-mudra-nominates-puma-suede-gully-and-project-free-period-90480.html" },
      { type: "video", src: "./evidence/gully_rangoli.mp4", caption: "Street dance on a rangoli, Suede Gully", source: "PUMA", href: YT("6Twmltjg5Ks", 139) },
      { type: "image", src: "./evidence/gully_drum.webp", caption: "The Drum on PUMA's four-language street-culture push", source: "The Drum", href: "https://www.thedrum.com/news/2017/11/07/puma-integrates-indian-graffiti-street-dance-and-hip-hop-four-languages-woo" },
      { type: "video", src: "./evidence/one8.mp4", caption: "one8, Virat Kohli's line with PUMA", source: "one8", href: YT("B5SznGUnGyw", 9) },
    ],
  },
  {
    id: "enpointe",
    label: "PUMA: En Pointe",
    p: 0.5,
    focus: { c: [-4.70, 0.88, 9.87], w: 2.62, h: 1.28, pitch: 12 },
    sticky: {
      tone: "pink",
      title: "PUMA India",
      dates: "2014 - 2021",
      lines: ["Propah Lady: award winner", "Suede Gully: Cannes list", "En Pointe: +52% sales"],
      active: 2,
    },
    logos: ["puma"],
    clip: "enpointe",
    media: [
      { type: "video", src: "./evidence/enpointe_1.mp4", caption: "En Pointe with Disha Patani and Bani J, 2018", source: "PUMA", href: YT("F_CiXKRAPCQ", 22) },
      { type: "video", src: "./evidence/enpointe_2.mp4", caption: "En Pointe: ballet meets the gym", source: "PUMA", href: YT("F_CiXKRAPCQ", 51) },
    ],
  },
  {
    id: "client",
    label: "Meta: Client Partner",
    p: 0.556,
    focus: { c: [-9.0, 0.4, 3.56], w: 3.2, h: 2.0, pitch: 14 },
    sticky: {
      tone: "blue",
      title: "Client Partner",
      dates: "May 2021 - Jul 2025",
      lines: ["Meta's advisor to India's top retail & eCommerce groups", "Turned a steep decline into double-digit growth"],
    },
    logos: ["meta"],
    clip: "meta",
    media: [
      { type: "video", src: "./evidence/capi_1.mp4", caption: "Meta's Conversions API, explained by Meta", source: "Meta for Business", href: YT("sGLWd28YUjk", 10) },
      { type: "image", src: "./evidence/capi.webp", caption: "About Conversions API, Meta Business Help Center", source: "Meta", href: "https://www.facebook.com/business/help/2041148702652965" },
      { type: "video", src: "./evidence/capi_2.mp4", caption: "How the Conversions API connects to Meta", source: "Meta for Business", href: YT("sGLWd28YUjk", 16) },
    ],
  },
  {
    id: "ai",
    label: "Meta: AI Partnerships",
    p: 0.5,
    focus: { c: [-8.24, 1.11, 7.01], w: 3.8, h: 1.8, pitch: 12 },
    sticky: {
      tone: "rose",
      title: "AI Partnerships @ Meta",
      dates: "Jul 2025 - Present",
      lines: [
        "Helps India's startups & enterprises adopt Meta AI",
        "Moves AI use cases from pilot to real deployment",
        "Builds dev enablement programs & case studies",
        "Brings partners onto Muse & the Model API",
      ],
    },
    logos: ["meta", "fal"],
    clip: "api",
    media: [
      { type: "image", src: "./evidence/spark_blog.webp", caption: "Build with Muse Spark on the Meta Model API", source: "Meta for Developers", href: "https://developer.meta.com/ai/resources/blog/build-with-muse-spark/" },
      { type: "video", src: "./evidence/fal_1.mp4", caption: "fal, one of the launch partners", source: "fal", href: YT("fcBfGnpUKjI", 0) },
      { type: "image", src: "./evidence/model_api.webp", caption: "The Meta Model API home page", source: "Meta for Developers", href: "https://developer.meta.com/ai/products/meta-model-api/" },
      { type: "video", src: "./evidence/fal_2.mp4", caption: "Calling models through fal", source: "fal", href: YT("fcBfGnpUKjI", 10) },
    ],
  },
  {
    id: "launches",
    label: "Launches I'm proud of",
    p: 0.583,
    focus: { c: [-13.09, 2.08, 4.08], w: 4.8, h: 1.6, pitch: 2 },
    clip: "india",
    media: [
      { type: "image", src: "./evidence/muse_india.webp", caption: "Muse is now in India, 15 December 2026", source: "Meta Newsroom", href: "https://about.fb.com/news/2026/12/muse-is-now-in-india-and-connects-people-with-the-brands-they-love-and-use-daily/" },
      { type: "video", src: "./evidence/muse_tv9.mp4", caption: "Muse's India launch on the evening news", source: "TV9 Bharatvarsh", href: YT("YYh4NaZJ96c", 91) },
      { type: "image", src: "./evidence/muse_bt.webp", caption: "Business Today on Muse in India", source: "Business Today", href: "https://www.businesstoday.in/technology/news/story/meta-muse-ai-arrives-in-india-on-ios-book-trips-order-food-and-handle-everyday-tasks-573628-2026-12-16" },
    ],
  },
  {
    id: "schumi",
    label: "Schumi",
    p: 0.583,
    focus: { c: [-12.81, 4.28, 4.75], w: 2.4, h: 2.0, pitch: 0 },
    logos: ["ferrari", "f1"],
    clip: "schumi",
    media: [
      { type: "video", src: "./evidence/schumi_rain.mp4", caption: "Schumacher's first win for Ferrari, Spain 1996", source: "FORMULA 1", href: YT("qG5S8T-iwUg", 28) },
      { type: "video", src: "./evidence/schumi_podium.mp4", caption: "On the top step in Barcelona, 1996", source: "FORMULA 1", href: YT("qG5S8T-iwUg", 55) },
    ],
  },
  {
    id: "wire",
    label: "On the wire",
    p: 0.6,
    focus: { c: [-12.95, 3.2, 4.4], w: 6.2, h: 4.2, pitch: 2 },
    clip: "wire",
    media: [],
  },
  {
    id: "classifieds",
    label: "Classifieds",
    p: 0.722,
    focus: { c: [-13.28, 4.42, -1.79], w: 3.9, h: 1.3, pitch: 1 },
    clip: "wanted",
    media: [],
  },
  {
    id: "goodbye",
    label: "Reach out",
    p: 0.833,
    focus: { c: [-2.67, 4.43, -12.55], w: 3.4, h: 1.2, pitch: 1 },
    clip: "late",
    media: [],
  },
];
