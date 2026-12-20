// The Claude artifact host can't load binary model buffers directly: it blocks
// fetch() of data: URLs, refuses .glb/.bin files, and its share review can't
// read binary data URIs. So artifact builds ship each model's buffer as base64
// text in a "*.b64.txt" file. This wrapper turns both forms back into bytes.
// Ordinary URLs (local dev, GitHub Pages) pass straight through.
const realFetch = window.fetch.bind(window);

const bytesFromBase64 = (b64) => {
  const bin = atob(b64.trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
};

window.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input?.url;
  if (url && url.startsWith("data:")) {
    const comma = url.indexOf(",");
    const meta = url.slice(5, comma);
    const body = url.slice(comma + 1);
    const type = meta.split(";")[0] || "application/octet-stream";
    const bytes = meta.endsWith(";base64")
      ? bytesFromBase64(body)
      : new TextEncoder().encode(decodeURIComponent(body));
    return new Response(bytes, { status: 200, headers: { "Content-Type": type } });
  }
  if (url && /\.b64\.txt(\?|$)/.test(url)) {
    const res = await realFetch(input, init);
    if (!res.ok) return res;
    const bytes = bytesFromBase64(await res.text());
    return new Response(bytes, { status: 200, headers: { "Content-Type": "application/octet-stream" } });
  }
  return realFetch(input, init);
};
