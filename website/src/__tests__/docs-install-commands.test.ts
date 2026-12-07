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
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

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
