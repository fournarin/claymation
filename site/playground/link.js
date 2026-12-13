// The scene in a link: the code is deflated and base64url-encoded so it fits in the URL's hash, which never
// reaches a server. 'z' marks deflate-raw (every current browser), 'u' plain UTF-8 where compression is missing.
const b64url = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export async function pack(text, { compress = typeof CompressionStream === 'function' } = {}) {
  const bytes = new TextEncoder().encode(text);
  return compress ? 'z' + b64url(await through(bytes, new CompressionStream('deflate-raw'))) : 'u' + b64url(bytes);
}

export async function unpack(value) {
  const bytes = unb64url(value.slice(1));
  if (value[0] === 'z') return new TextDecoder('utf-8', { fatal: true }).decode(await through(bytes, new DecompressionStream('deflate-raw')));
  if (value[0] === 'u') return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  throw new Error('not a playground link');
}
