// The words on the walls. Edit them here and they are cut out of paper again on the next load.
//
//   letters  big standing letters: x, y = top left corner (no y: centred up and down), w = the widest
//            they may be, size = letter height, all in card widths from the middle of the card. A
//            line is [words, "gold"] or just words.
//   print    one smaller printed line
//   card     printed on a job card: title, when, lines
//   frame    where the card really sits, when that isn't the stop's own focus (tour.js)
//   strip    words on the torn strip pinned above: its own centre and width
//   sign     a paper board to hang behind the letters: [width, height, colour]

export const WALLS = {
  front: {
    frame: { c: [5.73, 4.74, -11.23], n: [-0.47, 0, 0.88], w: 2.6, flat: true },
    sign: [0.95, 0.42, "#2f4f86"],
    letters: { x: -0.42, w: 0.84, size: 0.14, lines: ["Merin's corner", ["of the internet", "gold"]] },
  },
  about: {
    strip: { c: [13.221, 5.053, 2.056], w: 2.77, letters: { center: true, w: 0.72, size: 0.105, lines: ["About me"] } },
    letters: { x: -0.46, y: -0.02, w: 0.66, size: 0.075, lines: ["Bengaluru born,", "Salzburg seasoned,", ["forever curious", "gold"]] },
  },
  favs: {
    letters: { x: -0.46, y: 0.23, w: 0.62, size: 0.075, pitch: 0.1, lines: [["Formula 1", "gold"], "Hills in Laos", "Pad thai", "Sneakers", "Spy thrillers"] },
  },
  years: {
    letters: { x: -0.46, y: 0.2, w: 0.8, size: 0.088, lines: [["Thirteen years", "gold"], "where brands,", "business and", "technology meet"] },
  },
  mywork: {
    strip: { c: [-2.374, 5.897, 13.871], w: 2.76, letters: { center: true, w: 0.72, size: 0.12, lines: ["My work"] } },
    letters: { x: -0.33, y: 0.1, w: 0.62, size: 0.07, lines: ["Four companies,", "two countries,", ["one thread", "gold"]] },
    print: { x: -0.33, y: -0.155, size: 0.03, max: 0.66, text: "Helping great brands meet great technology" },
  },
  loop: {
    frame: { c: [-2.01, 0.42, 9.98], n: [0.08, 0, -1], w: 2.9, flat: true },
    card: { title: "LOOP New Media", when: "2016 to 2017", lines: ["Social for PUMA Motorsport, with", "Ferrari, Mercedes, Red Bull and BMW", "From Salzburg, Austria"] },
  },
  puma: {
    frame: { c: [-4.7, 0.79, 9.87], n: [0.39, 0, -0.92], w: 2.9, flat: true },
    card: { title: "PUMA India", when: "2014 to 2021", lines: ["Propah Lady, gold", "Suede Gully, Cannes", "En Pointe, up 52%"] },
  },
  ai: {
    frame: { c: [-8.23, 1.16, 7.02], n: [0.78, 0, -0.62], w: 2.9, flat: true },
    card: { title: "AI Partnerships", when: "Meta, 2025 to now", lines: ["Helps startups and enterprises take", "AI from pilot to real use", "Brings partners to Muse"] },
  },
  client: {
    frame: { c: [-8.97, 0.32, 3.66], n: [0.96, 0, -0.27], w: 2.9, flat: true },
    card: { title: "Client Partner", when: "Meta, 2021 to 2025", lines: ["Advised India's top retail groups", "Steep decline to double-digit growth"] },
  },
  launches: {
    print: { x: -0.46, y: 0.155, size: 0.034, text: "Launches I'm proud of" },
    letters: { x: -0.46, y: 0.1, w: 0.52, size: 0.075, lines: [["Muse", "gold"], "Meta Model API", "Muse in India"] },
  },
  classifieds: {
    letters: { x: -0.46, y: 0.13, w: 0.78, size: 0.1, wait: 1.1, lines: ["Got an AI idea", ["for India?", "gold"]] },
    print: { x: -0.455, y: -0.145, size: 0.042, max: 0.74, text: "Or just want to talk F1 and sneakers" },
  },
  goodbye: {
    letters: { x: -0.44, y: 0.11, w: 0.84, size: 0.17, lines: [["Let's talk", "gold"]] },
    print: { x: -0.43, y: -0.115, size: 0.05, text: "Reach out anytime" },
  },
};
