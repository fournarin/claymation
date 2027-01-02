// The scenes somebody keeps by name in their own browser, the newest first. They are one entry of their own, so the
// draft beside them stays as it is. `store` is the playground's: its set says whether the browser kept the value.
export const NOT_KEPT = 'Not saved: this browser blocks storage, or it is full. Download the scene or share its link to keep it.';

export function mine(store) {
  const all = () => { try { return JSON.parse(store.get('scenes', '[]')); } catch { return []; } };
  const put = (list) => store.set('scenes', JSON.stringify(list));
  return {
    all,
    save: (name, code) => put([{ name, code }, ...all().filter((s) => s.name !== name)]),
    rename: (from, to) => put(all().map((s) => (s.name === from ? { ...s, name: to } : s))),
    remove: (name) => put(all().filter((s) => s.name !== name)),
  };
}
