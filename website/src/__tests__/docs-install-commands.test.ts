/**
 * Regression guard for #1786: every install command on /docs/installation
 * must point at something that exists.
 *
 * - The one-liner uses the homepage installer (https://setup.caro.sh). The
 *   old https://caro.sh/install.sh URL returns 404, and `curl -f … | sh`
 *   fails silently on it.
 * - The installer is a bash script, so it never runs under `| sh`.
 * - Cargo installs the `caro` crate. `cmdai` is the old name, stuck at 0.1.0.
 * - Release asset names follow `caro-<version>-<platform>`, the names that
 *   release.yml uploads (for example `caro-1.5.0-macos-silicon`).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const page = readFileSync(
  fileURLToPath(new URL('../pages/docs/installation.astro', import.meta.url)),
  'utf8',
);

const PLATFORMS = ['macos-silicon', 'macos-intel', 'linux-amd64', 'linux-arm64', 'windows-amd64.exe'];

describe('/docs/installation install commands (#1786)', () => {
  it('uses the working homepage installer', () => {
    expect(page).toContain('https://setup.caro.sh');
  });

  it('does not reference the dead caro.sh/install URLs', () => {
    expect(page).not.toMatch(/https:\/\/(www\.)?caro\.sh\/install/);
  });

  it('never pipes the bash installer into sh', () => {
    expect(page).not.toMatch(/\|\s*sh\b/);
  });

  it('fails loudly when a download fails', () => {
    // curl without -f saves a 404 page and exits 0; wget -q hides the error.
    for (const [cmd] of page.matchAll(/^.*\bcurl\b.*$/gm)) {
      expect(cmd).toMatch(/\s-[a-zA-Z]*f/);
    }
    expect(page).not.toMatch(/wget\s+-q/);
  });

  it('installs the caro crate, not the old cmdai crate', () => {
    expect(page).toContain('cargo install caro');
    expect(page).not.toMatch(/cargo install cmdai/);
  });

  it('names release assets the way release.yml uploads them', () => {
    const assets = [...page.matchAll(/caro-(?:[\d.]+|\$\{?VERSION\}?)-[a-z0-9.-]+/g)].map((m) => m[0]);
    expect(assets.length).toBeGreaterThan(0);
    for (const asset of assets) {
      const platform = asset.replace(/^caro-(?:[\d.]+|\$\{?VERSION\}?)-/, '');
      expect(PLATFORMS).toContain(platform);
    }
    for (const platform of PLATFORMS) {
      expect(page).toContain(platform);
    }
    // Old unversioned names (caro-darwin-arm64, caro-linux-x86_64, ...) are 404.
    expect(page).not.toMatch(/caro-(darwin|linux|windows)-(arm64|x86_64)/);
  });
});

/**
 * Runs the documented download commands with stub `curl`, `wget` and `sudo`,
 * so nothing touches the network or the system. `bash <(curl …)` and
 * `curl … | sh` both exit 0 when the download fails, because the shell drops
 * the downloader's exit status. A static check of the flags cannot see that.
 */
describe('/docs/installation download commands stop on a failed download (#1786)', () => {
  const blocks = [...page.matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g)]
    .map((m) => m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))
    .filter((code) => /^\s*(?:bash\b.*)?\b(?:curl|wget)\b/m.test(code));
  const installers = blocks.filter((code) => code.includes('setup.caro.sh'));
  const manual = blocks.filter((code) => code.includes('releases/download'));

  // Finds the output file from -o FILE, -O FILE (wget) or curl's -O (URL
  // basename). With no output file it prints to stdout. A failed download
  // leaves an empty file, as `wget -O` does.
  const DOWNLOADER = `#!/bin/sh
tool=\${0##*/} out= url= remote=
while [ $# -gt 0 ]; do
  case $1 in
    --proto) shift ;;
    http*) url=$1 ;;
    -O-) ;;
    -o) out=$2; shift ;;
    -O) if [ "$tool" = wget ]; then out=$2; shift; else remote=1; fi ;;
    --*) ;;
    -*O) remote=1 ;;
  esac
  shift
done
[ -z "$remote" ] || out=\${url##*/}
if [ "$STUB_DOWNLOAD" = fail ]; then
  [ -z "$out" ] || : > "$out"
  echo "$tool: download failed" >&2
  exit 22
fi
script='echo ran >> "$STUB_LOG"'
if [ -n "$out" ]; then printf '%s\\n' "$script" > "$out"; else printf '%s\\n' "$script"; fi
`;
  const SUDO = `#!/bin/sh
echo "sudo $*" >> "$STUB_LOG"
`;

  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'caro-docs-install-'));
    mkdirSync(join(dir, 'bin'));
    mkdirSync(join(dir, 'cwd'));
    for (const [name, body] of [['curl', DOWNLOADER], ['wget', DOWNLOADER], ['sudo', SUDO]]) {
      writeFileSync(join(dir, 'bin', name), body, { mode: 0o755 });
    }
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  function run(shell: string, code: string, download: 'ok' | 'fail') {
    const log = join(dir, 'log');
    const { status } = spawnSync(shell, ['-c', code], {
      cwd: join(dir, 'cwd'),
      env: { PATH: `${join(dir, 'bin')}:/usr/bin:/bin`, STUB_DOWNLOAD: download, STUB_LOG: log },
      encoding: 'utf8',
    });
    return { status, log: existsSync(log) ? readFileSync(log, 'utf8').trim() : '' };
  }

  it('finds the curl, wget and manual download blocks', () => {
    expect(installers).toHaveLength(2);
    expect(manual).toHaveLength(1);
  });

  // `sh` too: a visitor's shell is not always bash.
  it.each(['bash', 'sh'])('installer commands work from %s and report a failed download', (shell) => {
    for (const code of installers) {
      expect(run(shell, code, 'ok'), code).toEqual({ status: 0, log: 'ran' });
      rmSync(join(dir, 'log'));
      const failed = run(shell, code, 'fail');
      expect(failed.status, code).not.toBe(0);
      expect(failed.log, code).toBe('');
    }
  });

  it.each(['bash', 'sh'])('manual install from %s never installs a failed download', (shell) => {
    const [code] = manual;
    expect(run(shell, code, 'ok')).toEqual({
      status: 0,
      log: expect.stringMatching(/^sudo mv caro-[\d.]+-macos-silicon \/usr\/local\/bin\/caro$/),
    });
    rmSync(join(dir, 'log'));
    const failed = run(shell, code, 'fail');
    expect(failed.status).not.toBe(0);
    expect(failed.log).toBe('');
  });
});
