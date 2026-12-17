// batch26/wcget.py reads its hosts from the register's tool-hosts.json (RM96). A file that is missing, or whose `hosts`
// is anything but a list of strings, refuses every host with exit 2 and no traceback. Every case here is refused
// before any request: the tool checks the host before it reads a robots file, so nothing reaches the network.
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterAll, describe, expect, it } from 'vitest';

const TOOL = join(process.cwd(), 'scripts/ingest/research/batch26/wcget.py');
const roots: string[] = [];
afterAll(() => roots.forEach((r) => rmSync(r, { recursive: true, force: true })));

/** a copy of the tool in a tree of its own, with `hostsFile` (text, or null for none) where the tool looks for it */
function run(hostsFile: string | null, url: string) {
  const root = mkdtempSync(join(tmpdir(), 'wcget-'));
  roots.push(root);
  const tool = join(root, 'research/batch26/wcget.py');
  mkdirSync(join(root, 'research/batch26'), { recursive: true });
  mkdirSync(join(root, 'lib/read-from'), { recursive: true });
  copyFileSync(TOOL, tool);
  if (hostsFile !== null) writeFileSync(join(root, 'lib/read-from/tool-hosts.json'), hostsFile);
  const r = spawnSync('python3', ['-I', tool, '--list', 'case', '--out', join(root, 'page.html'), url], { env: { ...process.env, WCGET_DIR: join(root, 'lock') }, encoding: 'utf8' });
  return { status: r.status, stderr: r.stderr };
}

describe('wcget.py takes its hosts from the register', () => {
  const refusesAll = (file: string | null) => {
    const r = run(file, 'https://weebcentral.com/series/x');
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('so every host is refused');
    expect(r.stderr).not.toContain('Traceback');
  };
  it('no file: every host refused', () => refusesAll(null));
  it('not JSON: every host refused', () => refusesAll('{ not json'));
  it('hosts null: every host refused', () => refusesAll('{"hosts": null}'));
  it('hosts a number: every host refused', () => refusesAll('{"hosts": 7}'));
  it('hosts a mapping: every host refused', () => refusesAll('{"hosts": {"weebcentral.com": true}}'));
  it('hosts a list holding a number: every host refused', () => refusesAll('{"hosts": ["weebcentral.com", 3]}'));
  it('the file a list, not a mapping: every host refused', () => refusesAll('["weebcentral.com"]'));
  it('a host not on the list is refused by name', () => {
    const r = run('{"hosts": ["weebcentral.com"]}', 'https://example.com/x');
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('example.com is not one of');
    expect(r.stderr).not.toContain('Traceback');
  });
});
