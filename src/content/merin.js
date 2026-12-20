// Everything The Merin Times prints. Facts from Merin's public LinkedIn profile and posts.

export const LINKEDIN = "https://www.linkedin.com/in/merin-mandanna-41677412/";

export const DATELINE = "Bengaluru edition · Monday, 21 December 2026 · Scroll to turn the page";

// Chapters follow the camera around the room (scroll progress 0..1).
export const CHAPTERS = [0, 0.11, 0.235, 0.36, 0.49, 0.62, 0.74, 0.87, 1.01];

// side: "L" (top left) or "R" (bottom right). img: /news/*.webp, or none for a text-only story.
export const CLIPPINGS = [
  {
    id: "extra", chapter: 0, side: "L", img: "./news/press.webp", folio: "Front page",
    headline: "EXTRA! Merin's world goes paper",
    dek: "Thirteen years of *brands, sneakers, Formula 1 and AI*, cut, folded and pinned to four walls.",
    body: "Walk the room to read it. Winter is the front page, spring is about her, summer is the work, and fall is where you say hello. Click any clipping to read the full story.",
  },
  {
    id: "index", chapter: 0, side: "R", folio: "Inside",
    headline: "In this edition",
    list: ["Bengaluru, p.2", "Salzburg at F1 speed, p.3", "PUMA's big swings, p.4", "Meta, p.6", "The AI Wire, p.8", "Classifieds, back page"],
  },
  {
    id: "isro", chapter: 1, side: "L", img: "./news/bengaluru.webp", folio: "City, p.2",
    headline: "Bengaluru engineer's first orbit: ISRO",
    dek: "An R.V. College of Engineering student, she interned at *ISRO in 2009*, building databases.",
    body: "Then came HDFC Bank in 2010 and an EY summer internship in 2012. The engineering stuck: she still likes knowing how the thing works before she sells it.",
  },
  {
    id: "ey", chapter: 1, side: "R", img: "./news/ey.webp", folio: "Business, p.2",
    headline: "Consultant cracks the retail code",
    dek: "At EY (2013-14) she advised *retail, real estate and food service* clients.",
    body: "Titan, Purvankara and AB Mauri were among them. It was a crash course in how big brands make decisions, and it set up everything after.",
  },
  {
    id: "loop", chapter: 2, side: "L", img: "./news/salzburg.webp", folio: "Sport, p.3",
    headline: "From Bengaluru to Salzburg, at F1 speed",
    dek: "At LOOP New Media (2016-17) she ran social for *@PUMAMotorsport* with Ferrari, Mercedes, Red Bull Racing and BMW.",
    body: "Formula 1 and DTM teams, @puma and @pumasportstyle, PUMA's employer brand, and B2B content for Red Bull Media House. Schumacher fan, so no complaints.",
  },
  {
    id: "travel", chapter: 2, side: "R", img: "./news/travel.webp", folio: "Weekend, p.3",
    headline: "Off duty: hills, Laos and pad thai",
    dek: "Ask her about *the next best travel spot*. Then ask her about sneakers.",
    body: "All the hills, a soft spot for Laos, strong opinions on pad thai, and a good spy-thriller binge for the flight home.",
  },
  {
    id: "gully", chapter: 3, side: "L", img: "./news/gully.webp", folio: "Culture, p.4",
    headline: "Suede Gully makes India's Cannes shortlist",
    dek: "PUMA's 2017 love letter to street culture was *shortlisted from India for Cannes Lions 2018*.",
    body: "Part of a PUMA India run that also brought One8 and #ComeOutAndPlay with Virat Kohli, and the first sneaker he designed, the Basket Classic one8.",
  },
  {
    id: "enpointe", chapter: 3, side: "R", img: "./news/enpointe.webp", folio: "Business, p.4",
    headline: "En Pointe lifts daily sales 52%",
    dek: "The 2018 campaign with Disha Patani, launched globally with Selena Gomez, lifted *average daily sales units by 52%*.",
    body: "Ballet met sneakers, and the numbers followed. Merin was at PUMA India from 2014 to 2021, rising from retail analyst to Senior Manager, Digital & Social.",
  },
  {
    id: "propah", chapter: 4, side: "L", img: "./news/propah.webp", folio: "Awards, p.5",
    headline: "Propah Lady wins at YouTube Works",
    dek: "PUMA's 2020 women's campaign took a *YouTube Works India Award* in 2021 and *gold at the ET Shark Awards*.",
    body: "A campaign about women who show up and play hard, made in a year when nobody could leave the house.",
  },
  {
    id: "meta", chapter: 4, side: "R", img: "./news/retail.webp", folio: "Markets, p.6",
    headline: "Meta partner turns decline into double-digit growth",
    dek: "As Client Partner (2021-25) she advised *India's largest eCommerce and retail groups*.",
    body: "She led a two-year Conversions API adoption push and ran India- and APAC-first retail pilots, taking her portfolio from steep decline to double-digit growth.",
  },
  {
    id: "api", chapter: 5, side: "L", img: "./news/stage.webp", folio: "AI Wire, p.8",
    headline: "Meta Model API opens to the world",
    dek: "Muse Spark, Muse Image, Muse Voice Transcribe, SAM 3.1 and more, with *Cursor, Cognition, Cline, Vercel, OpenRouter, OpenCode, fal and Cloudflare* on board.",
    body: "Merin now works on AI Partnerships at Meta, helping companies across India adopt Meta's AI and move use cases from pilot to real deployment.",
  },
  {
    id: "india", chapter: 5, side: "R", img: "./news/india.webp", folio: "AI Wire, p.8",
    headline: "Muse lands in India with 19 partners",
    dek: "Zomato, Swiggy, Blinkit, Instamart, bigbasket, MakeMyTrip, BookMyShow, Urban Company, Practo and more, *live on day one*.",
    body: "Meta's personal AI agent arrived with ixigo, Paytm Travel, District, Aditya Birla Lifestyle Brands, Uber Parcel, Curefit, Orange Health Labs, Ultrahuman and Woohoo Gifting too.",
  },
  {
    id: "schumi", chapter: 6, side: "L", img: "./news/schumi.webp", folio: "People, p.9",
    headline: "Her AI agent is called Schumi",
    dek: "Merin named her Muse after *Michael Schumacher*. Naturally.",
    body: "Formula 1 forever. The agent runs the errands; she gets back to partnerships.",
  },
  {
    id: "wire", chapter: 6, side: "R", folio: "AI Wire, p.10",
    headline: "Also on the wire",
    list: [
      "Muse Voice Transcribe tops Artificial Analysis",
      "Muse Ember: a small model for builders",
      "Muse for Small Business plugs into Canva, Figma, Notion, Shopify, Slack and Zapier",
      "Muse hits #1 on the US App Store after Connect",
    ],
  },
  {
    id: "wanted", chapter: 7, side: "L", folio: "Classifieds",
    headline: "WANTED: builders with an AI idea for India",
    dek: "Startups and enterprises who want Meta's AI *in front of real users*, not stuck in a pilot.",
    body: "Apply within. Sneaker talk and F1 predictions also accepted.",
    cta: { label: "Write to Merin on LinkedIn", href: LINKEDIN },
  },
  {
    id: "late", chapter: 7, side: "R", img: "./news/press.webp", folio: "Late edition",
    headline: "Thanks for reading",
    dek: "Keep scrolling and the paper starts over. *Feel free to reach out anytime!*",
    body: "Open the Info tab for the full broadsheet: every role, every number, and the AI news she is working on now.",
  },
];

export const WIRE = [
  "Muse is live in India with 19 launch partners",
  "Meta Model API now generally available: fal, Cursor, Cognition, Cline, Vercel, OpenRouter, OpenCode and Cloudflare on board",
  "Muse Voice Transcribe ranks #1 on Artificial Analysis",
  "Muse Ember: a small model for builders",
  "Muse for Small Business connects Asana, Box, Canva, Dropbox, Figma, Notion, Shopify, Slack and Zapier",
  "Muse Spark Open released",
  "Muse hits #1 on the US App Store after Connect 2026",
  "Merin's Muse is named Schumi",
];

export const CAREER = [
  ["2025 -", "Business Development Manager, AI Partnerships", "Meta, Bengaluru"],
  ["2021 - 25", "Client Partner, eCommerce & Retail", "Meta"],
  ["2017 - 21", "Assistant Manager to Senior Manager, Digital & Social", "PUMA India"],
  ["2016 - 17", "Social Media Marketing Manager", "LOOP New Media, Salzburg"],
  ["2014 - 16", "Retail Business Analyst", "PUMA, Bengaluru"],
  ["2013 - 14", "Consultant", "EY, Bengaluru"],
  ["Earlier", "Interned at ISRO (2009), HDFC Bank (2010), EY (2012)", "R.V. College of Engineering"],
];

export const NUMBERS = [
  ["13", "years where brands, business and tech meet"],
  ["+52%", "daily sales units, En Pointe"],
  ["19", "Muse launch partners in India"],
  ["1", "Cannes Lions shortlist, Suede Gully"],
];
