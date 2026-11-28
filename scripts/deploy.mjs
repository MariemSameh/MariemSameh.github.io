// Builds the site and publishes dist/ to the `gh-pages` branch (served by GitHub Pages).
// Usage: npm run deploy
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const run = (cmd, cwd) => execSync(cmd, { stdio: 'inherit', cwd });
const out = (cmd, cwd) => execSync(cmd, { cwd }).toString().trim();

const dist = join('dist', 'mariem-portfolio', 'browser');
const remote = out('git remote get-url origin');
const sha = out('git rev-parse --short HEAD');

run('npm run build');
cpSync(join(dist, 'index.html'), join(dist, '404.html')); // fallback for unknown paths (routing itself is hash-based)
writeFileSync(join(dist, '.nojekyll'), '');

const work = mkdtempSync(join(tmpdir(), 'gh-pages-'));
try {
  let hasBranch = true;
  try {
    out(`git ls-remote --exit-code --heads origin gh-pages`);
  } catch {
    hasBranch = false;
  }
  if (hasBranch) {
    run(`git clone --quiet --depth 1 --branch gh-pages "${remote}" .`, work);
  } else {
    run('git init --quiet -b gh-pages', work);
    run(`git remote add origin "${remote}"`, work);
  }
  for (const f of readdirSync(work)) if (f !== '.git') rmSync(join(work, f), { recursive: true, force: true });
  cpSync(dist, work, { recursive: true });

  const name = out('git config user.name');
  const email = out('git config user.email');
  run(`git -c user.name="${name}" -c user.email="${email}" add -A`, work);
  if (!existsSync(join(work, '.git')) || out('git status --porcelain', work) === '') {
    console.log('Nothing changed, skipping deploy.');
  } else {
    run(`git -c user.name="${name}" -c user.email="${email}" commit --quiet -m "Deploy ${sha}"`, work);
    run('git push --quiet origin gh-pages', work);
    console.log('Deployed → https://mariemsameh.github.io');
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
