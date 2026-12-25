// "a *b* c" -> a <mark>b</mark> c, a highlighter swipe
export const Ink = ({ text }) => text.split("*").map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
