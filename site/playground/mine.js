// The scenes somebody keeps by name in their own browser, the newest first. Saving one again keeps its place and the time
// it was created (`at`). They are one entry of their own, so the draft beside them stays as it is. `store` is the
// playground's: its set says whether the browser kept the value.
export const NOT_KEPT = 'Not saved: this browser blocks storage, or it is full. Download the scene or share its link to keep it.';

export function mine(store) {
  // Only what is a scene: the playground reads this as it starts, and an entry that is broken must not stop it.
  const all = () => { try { return JSON.parse(store.get('scenes', '[]')).filter((s) => typeof s?.name === 'string' && typeof s.code === 'string'); } catch { return []; } };
  const put = (list) => store.set('scenes', JSON.stringify(list));
  return {
    all,
    save(name, code) {
      const list = all(), was = list.find((s) => s.name === name);
      if (was) was.code = code; else list.unshift({ name, code, at: Date.now() });
      return put(list);
    },
    rename: (from, to) => put(all().map((s) => (s.name === from ? { ...s, name: to } : s))),
    remove: (name) => put(all().filter((s) => s.name !== name)),
  };
}
