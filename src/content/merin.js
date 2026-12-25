// Everything The Merin Times prints. Facts from Merin's public LinkedIn profile and posts.

export const LINKEDIN = "https://www.linkedin.com/in/merin-mandanna-41677412/";

export const DATELINE = "Bengaluru edition · Monday, 21 December 2026";

// shout: the few huge words on screen, *gold* between stars. headline: the full line, behind "Read more".
// img: /news/*.webp, shown when a stop has no real-world media of its own.
export const CLIPPINGS = [
  {
    id: "extra", img: "./news/press.webp",
    shout: "Hi, I'm *Merin*",
    headline: "Hi, I'm Merin",
    dek: "I work on *AI partnerships at Meta*. This is my room. Follow the plane, or throw your own: tap anywhere.",
    flat: "I work on *AI partnerships at Meta*. This is my room. Come in and look around.", // when there is no 3D
    start: true,
  },
  {
    id: "index", img: "./news/retail.webp",
    shout: "Bengaluru *to Salzburg*",
    headline: "Four companies, two countries",
    dek: "EY, LOOP, PUMA and Meta, across *Bengaluru and Salzburg*. Each one has a card on this wall.",
    body: "Next up: Formula 1 social from Salzburg, PUMA India's big campaigns, then AI and retail partnerships at Meta.",
  },
  {
    id: "isro", img: "./news/bengaluru.webp",
    shout: "It started at *ISRO*",
    headline: "Bengaluru engineer's first orbit: ISRO",
    dek: "An R.V. College of Engineering student, she interned at *ISRO in 2009*, building databases.",
    body: "Then came HDFC Bank in 2010 and an EY summer internship in 2012. The engineering stuck: she still likes knowing how the thing works before she sells it.",
  },
  {
    id: "ey", img: "./news/ey.webp",
    shout: "Cracking retail *at EY*",
    headline: "Consultant cracks the retail code",
    dek: "At EY (2013-14) she advised *retail, real estate and food service* clients.",
    body: "Titan, Purvankara and AB Mauri were among them. It was a crash course in how big brands make decisions, and it set up everything after.",
  },
  {
    id: "loop", img: "./news/salzburg.webp",
    shout: "Social *at F1 speed*",
    headline: "From Bengaluru to Salzburg, at F1 speed",
    dek: "At LOOP New Media (2016-17) she ran social for *@PUMAMotorsport* with Ferrari, Mercedes, Red Bull Racing and BMW.",
    body: "Formula 1 and DTM teams, @puma and @pumasportstyle, PUMA's employer brand, and B2B content for Red Bull Media House. Schumacher fan, so no complaints.",
  },
  {
    id: "travel", img: "./news/travel.webp",
    shout: "Hills, Laos, *pad thai*",
    headline: "Off duty: hills, Laos and pad thai",
    dek: "Ask her about *the next best travel spot*. Then ask her about sneakers.",
    body: "All the hills, a soft spot for Laos, strong opinions on pad thai, and a good spy-thriller binge for the flight home.",
  },
  {
    id: "gully", img: "./news/gully.webp",
    shout: "Shortlisted *at Cannes*",
    headline: "Suede Gully makes India's Cannes shortlist",
    dek: "PUMA's 2017 love letter to street culture was *shortlisted from India for Cannes Lions 2018*.",
    body: "Part of a PUMA India run that also brought One8 and #ComeOutAndPlay with Virat Kohli, and the first sneaker he designed, the Basket Classic one8.",
  },
  {
    id: "enpointe", img: "./news/enpointe.webp",
    shout: "Sales up *52%*",
    headline: "En Pointe lifts daily sales 52%",
    dek: "The 2018 campaign with Disha Patani, launched globally with Selena Gomez, lifted *average daily sales units by 52%*.",
    body: "Ballet met sneakers, and the numbers followed. Merin was at PUMA India from 2014 to 2021, rising from retail analyst to Senior Manager, Digital & Social.",
  },
  {
    id: "propah", img: "./news/propah.webp",
    shout: "Gold for *Propah Lady*",
    headline: "Propah Lady wins at YouTube Works",
    dek: "PUMA's 2020 women's campaign took a *YouTube Works India Award* in 2021 and *gold at the ET Shark Awards*.",
    body: "A campaign about women who show up and play hard, made in a year when nobody could leave the house.",
  },
  {
    id: "meta", img: "./news/retail.webp",
    shout: "Turned it *right around*",
    headline: "Meta partner turns decline into double-digit growth",
    dek: "As Client Partner (2021-25) she advised *India's largest eCommerce and retail groups*.",
    body: "She led a two-year Conversions API adoption push and ran India- and APAC-first retail pilots, taking her portfolio from steep decline to double-digit growth.",
  },
  {
    id: "api", img: "./news/stage.webp",
    shout: "The Model API *is open*",
    headline: "Meta Model API opens to the world",
    dek: "Muse Spark, Muse Image, Muse Voice Transcribe, SAM 3.1 and more, all open to build on, with *eight partners* on board.",
    body: "The eight are Cursor, Cognition, Cline, Vercel, OpenRouter, OpenCode, fal and Cloudflare. Merin now works on AI Partnerships at Meta, helping companies across India adopt Meta's AI and move use cases from pilot to real deployment.",
  },
  {
    id: "india", img: "./news/india.webp",
    shout: "Muse lands *in India*",
    headline: "Muse lands in India with 19 partners",
    dek: "Zomato, Swiggy, Blinkit, MakeMyTrip, BookMyShow, Practo and more, *live on day one*.",
    body: "Meta's personal AI agent arrived with Instamart, bigbasket, Urban Company, ixigo, Paytm Travel, District, Aditya Birla Lifestyle Brands, Uber Parcel, Curefit, Orange Health Labs, Ultrahuman and Woohoo Gifting too.",
  },
  {
    id: "schumi", img: "./news/schumi.webp",
    shout: "Her AI is *called Schumi*",
    headline: "Her AI agent is called Schumi",
    dek: "Merin named her Muse after *Michael Schumacher*. Naturally.",
    body: "Formula 1 forever. The agent runs the errands; she gets back to partnerships.",
  },
  {
    id: "wanted", img: "./news/stage.webp",
    shout: "Building *with AI?*",
    headline: "Building with AI for India?",
    dek: "Merin helps startups and enterprises put Meta's AI *in front of real users*, not stuck in a pilot.",
    cta: { label: "Write to Merin on LinkedIn", href: LINKEDIN },
  },
  {
    id: "late", img: "./news/travel.webp",
    shout: "Say *hi*",
    headline: "Thanks for stopping by",
    dek: "Sneakers, F1, AI or pad thai: *anytime*.",
    end: true,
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
