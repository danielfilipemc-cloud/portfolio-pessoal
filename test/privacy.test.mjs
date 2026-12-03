import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { projects } from '../projects.mjs';
import { projectDetail } from '../src/catalogue.mjs';

const root = new URL('../public/', import.meta.url);
const origin = 'https://danielcoelho.danielfilipemc.workers.dev';
const forbiddenName = /(?:^|\/)(?:\.env(?:\.|$)|\.dev\.vars(?:\.|$)|\.git(?:\/|$)|credentials\.json$|secrets\.json$|service-account[^/]*\.json$|\.npmrc$)|\.(?:pem|key|p12|pfx|jks|sqlite3?|db|sql|dump|bak|log|zip|7z|tar|gz|xlsx?|csv)$/i;
const suspicious = [
  /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/,
  /\b(?:ghp_|github_pat_|gho_|ghu_|ghs_|ghr_)[A-Za-z0-9_]{20,}/,
  /\bAKIA[A-Z0-9]{16}\b/,
  /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{24,}/,
  /\bAIza[A-Za-z0-9_-]{35}\b/,
  /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s"'<>]+:[^\s"'<>]+@/i,
  /[A-Za-z]:[\\/](?:Users|Documents and Settings)[\\/]/i,
];
async function walk(dir, prefix = '') {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = prefix + entry.name;
    assert.ok(!forbiddenName.test(name), 'Forbidden public file: ' + name);
    assert.ok(!entry.isSymbolicLink(), 'Unexpected public symlink: ' + name);
    const url = new URL(encodeURIComponent(entry.name) + (entry.isDirectory() ? '/' : ''), dir);
    if (entry.isDirectory()) await walk(url, name + '/');
    else if (/\.(?:html?|js|mjs|css|json|md|txt|xml|svg)$/i.test(name) || !entry.name.includes('.')) {
      const content = await readFile(url, 'utf8');
      for (const rule of suspicious) assert.ok(!rule.test(content), 'Potential secret or local path in public file: ' + name);
    }
  }
}

test('published assets exclude common secret files and credential patterns', async () => {
  await walk(root);
});
test('catalogue private and local projects do not publish application access URLs', () => {
  for (const project of projects) {
    const detail = projectDetail(project);
    if (['private', 'local'].includes(project.access)) {
      assert.equal(project.link, undefined, project.slug);
      assert.equal(detail.link, undefined, project.slug);
    }
    assert.equal(new URL(detail.url).origin, origin);
    if (detail.image) assert.equal(new URL(detail.image.url).origin, origin);
    if (detail.demonstration) assert.equal(new URL(detail.demonstration.url).origin, origin);
    if (detail.link) {
      const url = new URL(detail.link.url);
      assert.equal(url.protocol, 'https:');
      assert.ok(!url.username && !url.password && !url.search && !url.hash, 'Review access link: ' + project.slug);
    }
    for (const rule of suspicious) assert.ok(!rule.test(JSON.stringify(detail)), 'Potential secret or local path in catalogue: ' + project.slug);
  }
});
