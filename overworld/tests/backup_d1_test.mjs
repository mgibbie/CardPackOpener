// The daily database backup (tools/backup-d1.sh) must never wait for an answer: Task Scheduler runs it in a console
// nobody looks at. In December 2026 wrangler's "Ok to proceed?" hung it for days, and the later backups were skipped.
// Runs the real script on a stand-in `npx`, so nothing reaches Cloudflare.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'ok' : 'FAIL'} - ${m}`); };

// plain `bash` on Windows can be WSL's
const gitBash = 'C:/Program Files/Git/bin/bash.exe';
const bash = process.platform === 'win32' && fs.existsSync(gitBash) ? gitBash : 'bash';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'backup-d1-'));
try {
  for (const d of ['bin', 'tools']) fs.mkdirSync(path.join(dir, d));
  fs.copyFileSync(path.join(root, 'tools/backup-d1.sh'), path.join(dir, 'tools/backup-d1.sh'));
  // the stand-in asks as wrangler does: without the option it writes no dump
  fs.writeFileSync(path.join(dir, 'bin/npx'), `#!/usr/bin/env bash
echo "stand-in: $*"
skip=; out=
for a in "$@"; do
  case "$a" in
    -y|--skip-confirmation) skip=1;;
    --output=*) out="\${a#--output=}";;
  esac
done
[ -n "$skip" ] || { echo "Ok to proceed? (waiting)"; exit 9; }
echo "-- dump" > "$out"
`, { mode: 0o755 });

  const env = { ...process.env, CLOUDFLARE_API_TOKEN: 'none' };
  const key = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') || 'PATH';
  env[key] = path.join(dir, 'bin') + path.delimiter + env[key];
  const run = (...args) => spawnSync(bash, args, { cwd: dir, env, encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] });

  const found = run('-c', 'npx probe').stdout || '';
  ok(found.startsWith('stand-in: probe'), 'the stand-in npx is the one the script will call');
  if (found.startsWith('stand-in: probe')) {
    const r = run('tools/backup-d1.sh');
    const said = `${r.stdout || ''}${r.stderr || ''}`;
    ok(!said.includes('Ok to proceed?'), 'the export is never left waiting on a question');
    ok(r.status === 0, `the backup finishes (exit ${r.status})`);
    ok(/ d1 export magepunk-users --remote /.test(said), 'it exports the live database');
    const made = fs.existsSync(path.join(dir, 'backups')) ? fs.readdirSync(path.join(dir, 'backups')) : [];
    ok(made.length === 1 && /^magepunk-users-\d{8}-\d{6}\.sql$/.test(made[0]), `one dump is written (${made.join(', ') || 'none'})`);
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(`backup_d1: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
