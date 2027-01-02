// Puts everybody who has a part in an open pull request in its Assignees: whoever opened it, wrote a commit, commented or
// reviewed. Run by .github/workflows/assign.yml. Somebody who was taken off by hand stays off.
import { pathToFileURL } from 'node:url';

export const MOST = 10;      // GitHub takes no more
// Who is still missing, in the order they get a place. `off` is who was taken off.
export function missing({ author, commits = [], comments = [], reviews = [], assigned = [], off = [] }) {
  const has = new Set([...assigned, ...off].map((l) => l.toLowerCase())), out = [];
  for (const u of [author, ...commits, ...reviews, ...comments]) {
    if (!u || u.type !== 'User' || has.has(u.login.toLowerCase())) continue;
    has.add(u.login.toLowerCase()); out.push(u.login);
  }
  return out.slice(0, Math.max(0, MOST - assigned.length));
}

async function main() {
  const { REPO: repo, NUMBER: number, GH_TOKEN: token } = process.env;
  const ask = (path, body) => fetch(`https://api.github.com/repos/${repo}/${path}`, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' } });
  const api = async (path, body) => { const res = await ask(path, body); if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`); return res.json(); };
  const all = async (path) => { const out = []; for (let page = 1; ; page++) { const got = await api(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`); out.push(...got); if (got.length < 100) return out; } };
  const users = (list) => list.map((x) => x.user);

  for (const pr of number ? [await api(`pulls/${number}`)] : await all('pulls?state=open')) {
    if (pr.state !== 'open') continue;
    const n = pr.number;
    const [commits, comments, reviews, notes, events] = await Promise.all([`pulls/${n}/commits`, `issues/${n}/comments`, `pulls/${n}/reviews`, `pulls/${n}/comments`, `issues/${n}/events`].map(all));
    const off = events.filter((e) => e.event === 'unassigned' && e.assignee).map((e) => e.assignee.login);
    const want = missing({ author: pr.user, commits: commits.map((c) => c.author), comments: users(comments), reviews: users([...reviews, ...notes]), assigned: pr.assignees.map((a) => a.login), off });
    const may = [];      // GitHub drops a name it does not take without a word, such as the writer of a commit who never said anything
    for (const who of want) if ((await ask(`issues/${n}/assignees/${who}`)).status === 204) may.push(who);
    if (may.length) await api(`issues/${n}/assignees`, { assignees: may });
    console.log(`#${n}: ${may.length ? `added ${may.join(', ')}` : 'nobody to add'}`);
  }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
