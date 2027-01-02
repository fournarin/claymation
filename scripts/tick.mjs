// Ticks the boxes of a checklist in an issue, so nobody has to do it by hand. Run by .github/workflows/tick.yml.
// A merged pull request ticks the lines that link a file it changed, in the issues its description names.
// An issue closed as completed gets all its boxes ticked.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const BOX = /^(\s*[-*] )\[ \]/;

export function tick(body, files) {
  return body.split('\n').map((line) => {
    const done = !files || files.some((f) => line.includes(`/blob/main/${f})`));
    return done ? line.replace(BOX, '$1[x]') : line;
  }).join('\n');
}

export const named = (text) => [...new Set([...String(text || '').matchAll(/(?<![\w/])#(\d+)\b/g)].map((m) => Number(m[1])))];

const gh = (...args) => execFileSync('gh', ['api', ...args], { encoding: 'utf8', maxBuffer: 1e7 });

function main({ REPO, SHA, ISSUE }) {
  let numbers = [Number(ISSUE)];
  let files;
  if (SHA) {
    // The pull request whose merge made this push. A push without one ticks nothing.
    const pull = JSON.parse(gh(`repos/${REPO}/commits/${SHA}/pulls`)).find((p) => p.merged_at && p.merge_commit_sha === SHA);
    if (!pull) return;
    numbers = named(pull.body);
    files = gh('--paginate', `repos/${REPO}/pulls/${pull.number}/files`, '--jq', '.[].filename').split('\n').filter(Boolean);
  }
  for (const number of numbers) {
    let issue;
    try { issue = JSON.parse(gh(`repos/${REPO}/issues/${number}`)); } catch { continue; } // a number that is no issue
    if (issue.pull_request || !issue.body) continue;
    const body = tick(issue.body, files);
    if (body !== issue.body) gh('-X', 'PATCH', `repos/${REPO}/issues/${number}`, '-f', `body=${body}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main(process.env);
