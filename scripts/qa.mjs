// End-to-end QA against a running preview (npm run build && npx vite preview --port 4173).
// Drives the locally installed Chrome through playwright-core. Usage: npm run qa [-- desktop|mobile|reduced|nowebgl]
import { chromium, devices } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.QA_URL ?? 'http://localhost:4173/';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'qa-shots';
mkdirSync(OUT, { recursive: true });
const only = process.argv[2];

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
};

function watch(page, label) {
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${m.type()}] ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
  page.on('requestfailed', (r) => {
    if (!/^(mailto|chrome-extension):/.test(r.url())) errors.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(`[http ${r.status()}] ${r.url()}`);
  });
  return () => {
    const relevant = errors.filter((e) => !/GPU stall|GL_|WebGL.*(performance|ReadPixels)|Automatic fallback to software WebGL/i.test(e));
    check(`${label}: no console errors / failed requests`, relevant.length === 0, relevant.slice(0, 8).join(' | '));
  };
}

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

async function enter(page) {
  await page.waitForSelector('text=Enter without sound', { timeout: 15000 });
  await page.click('text=Enter without sound');
  await page.waitForTimeout(1200);
}

async function scrollTo(page, id) {
  await page.evaluate((i) => document.getElementById(i)?.scrollIntoView({ block: 'start' }), id);
  await page.waitForTimeout(900);
}

async function desktop(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const done = watch(page, 'desktop');
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[role="status"]', { timeout: 5000 }).catch(() => {});
  await page.screenshot({ path: `${OUT}/d-00-preloader.png` });
  await page.waitForSelector('#intro-title', { state: 'attached', timeout: 15000 });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${OUT}/d-01-intro.png` });
  check('intro: skip button present', await page.isVisible('text=Skip intro'));
  await enter(page);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/d-02-hero.png` });
  check('hero: name rendered', (await page.textContent('#portal-title'))?.includes('Mariem Sameh Salah'));
  check('no horizontal overflow (desktop)', (await overflow(page)) <= 0, `${await overflow(page)}px`);

  // CV download
  const cvHref = await page.getAttribute('header a[download]', 'href');
  const cvRes = await page.request.get(new URL(cvHref, BASE).href);
  check('CV link returns a PDF', cvRes.ok() && (cvRes.headers()['content-type'] ?? '').includes('pdf'), `${cvRes.status()} ${cvHref}`);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }).catch(() => null), page.click('header a[download]')]);
  check('CV button triggers a download', !!dl, dl ? await dl.suggestedFilename() : 'no download event');

  // Universe
  await scrollTo(page, 'universe');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/d-03-universe.png` });
  check('universe: WebGL canvas mounted', (await page.locator('#universe canvas').count()) > 0);
  // Click a planet in the 3D scene: find label of first body and click near it
  await page.click('nav[aria-label="Universe destinations"] >> text=Experience');
  await page.waitForTimeout(1800);
  check('universe → EXPERIENCE.exe opens', await page.isVisible('[role="dialog"][aria-label="EXPERIENCE.exe"]'));

  // OS
  await scrollTo(page, 'os');
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/d-04-os.png` });
  check('os: profile window booted', await page.isVisible('[role="dialog"][aria-label="PROFILE.exe"]'));
  check('os: terminal booted on wide screens', await page.isVisible('[role="dialog"][aria-label="TERMINAL.exe"]'));
  const term = page.locator('[role="dialog"][aria-label="TERMINAL.exe"] input');
  for (const cmd of ['help', 'whoami', 'projects', 'skills', 'experience', 'contact', 'neofetch', 'sudo hire mariem', 'nonsense']) {
    await term.fill(cmd);
    await term.press('Enter');
    await page.waitForTimeout(120);
  }
  const log = await page.textContent('[role="dialog"][aria-label="TERMINAL.exe"] [role="log"]');
  check('terminal: whoami', log.includes('Mariem Sameh Salah'));
  check('terminal: projects lists slugs', log.includes('energy-home') && log.includes('quran-similarities'));
  check('terminal: unknown command message', log.includes('command not found: nonsense'));
  check('terminal: easter egg', log.includes('permission granted'));
  await term.fill('whoa');
  await term.press('Tab');
  await page.screenshot({ path: `${OUT}/d-05-terminal.png` });

  // window controls
  const prof = '[role="dialog"][aria-label="PROFILE.exe"]';
  const before = await page.locator(prof).boundingBox();
  const bar = page.locator(`${prof} >> div.cursor-grab`).first();
  const bb = await bar.boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.mouse.down();
  await page.mouse.move(bb.x + bb.width / 2 + 160, bb.y + bb.height / 2 + 60, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const after = await page.locator(prof).boundingBox();
  check('window: drag moves it', Math.abs(after.x - before.x - 160) < 8, `${before.x}→${after.x}`);
  await page.click('button[aria-label="Maximize PROFILE.exe"]');
  await page.waitForTimeout(500);
  const maxed = await page.locator(prof).boundingBox();
  check('window: maximize fills desktop', maxed.width > 1000, `${maxed.width}px`);
  await page.click('button[aria-label="Restore PROFILE.exe"]');
  await page.click('button[aria-label="Minimize PROFILE.exe"]');
  await page.waitForTimeout(600);
  check('window: minimize hides it', (await page.getAttribute(prof, 'aria-hidden')) === 'true');
  await page.click('ul[aria-label="Open windows"] >> button[aria-label^="PROFILE.exe"]');
  await page.waitForTimeout(600);
  check('taskbar: restores minimized window', (await page.getAttribute(prof, 'aria-hidden')) !== 'true');
  for (const app of ['PROJECTS.exe', 'SKILLS.exe', 'EDUCATION.exe', 'RESUME.pdf', 'CONTACT.exe']) {
    await page.click(`ul[aria-label="Applications"] >> text=${app}`);
    await page.waitForTimeout(450);
    check(`os: ${app} opens`, await page.isVisible(`[role="dialog"][aria-label="${app}"]`));
  }
  await page.screenshot({ path: `${OUT}/d-06-os-many.png` });
  await page.click('button[aria-label="Close CONTACT.exe"]');
  await page.waitForTimeout(1000);
  check('window: close removes it', !(await page.isVisible('[role="dialog"][aria-label="CONTACT.exe"]')));

  // Lab
  await scrollTo(page, 'lab');
  await page.screenshot({ path: `${OUT}/d-07-lab-arch.png` });
  await page.click('#lab-panel-architecture button:has-text("Trace: POST")');
  await page.waitForTimeout(2900);
  check('lab: trace advances', (await page.textContent('#lab-panel-architecture')).includes('step 3/6'));
  await page.screenshot({ path: `${OUT}/d-08-lab-trace.png` });
  await page.click('#lab-tab-api');
  await page.waitForTimeout(500);
  await page.click('#lab-panel-api nav button:has-text("/api/admin/payments/{id}/verify")');
  await page.waitForTimeout(500);
  check('lab: API explorer shows verify endpoint', (await page.textContent('#lab-panel-api')).includes('VerifyPaymentRequest'));
  await page.screenshot({ path: `${OUT}/d-09-lab-api.png` });
  await page.click('#lab-tab-database');
  await page.waitForTimeout(800);
  await page.click('#lab-panel-database button[aria-pressed] >> text=Payments');
  await page.waitForTimeout(500);
  check('lab: DB entity detail', (await page.textContent('#lab-panel-database')).includes('VerificationNote'));
  await page.screenshot({ path: `${OUT}/d-10-lab-db.png` });
  await page.click('#lab-panel-database [role="radio"] >> text=Wajbaah');
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/d-11-lab-db-wajbah.png` });
  await page.click('#lab-tab-constellation');
  await page.waitForTimeout(800);
  await page.click('#lab-panel-constellation g[aria-label^="FastAPI"]');
  await page.waitForTimeout(500);
  check('lab: constellation detail', (await page.textContent('#lab-panel-constellation aside')).includes('EXBY.ai'));
  await page.screenshot({ path: `${OUT}/d-12-lab-constellation.png` });

  // Galaxy
  await scrollTo(page, 'galaxy');
  await page.screenshot({ path: `${OUT}/d-13-galaxy.png` });
  await scrollTo(page, 'world-energy-home');
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/d-14-world-1.png` });
  await scrollTo(page, 'world-quran-similarities');
  await page.screenshot({ path: `${OUT}/d-15-world-2.png` });
  await scrollTo(page, 'world-wajbah');
  await page.screenshot({ path: `${OUT}/d-16-world-3.png` });
  await page.click('#world-energy-home >> text=Open case study');
  await page.waitForTimeout(1500);
  check('case study opens + deep link', page.url().includes('#case/energy-home'));
  await page.screenshot({ path: `${OUT}/d-17-case.png` });
  await page.click('[aria-labelledby="case-title"] >> text=Real screens');
  await page.locator('[aria-labelledby="case-title"] ul button').first().click();
  await page.waitForTimeout(600);
  check('lightbox opens', await page.isVisible('button[aria-label="Close image"]'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  check('Esc closes lightbox only', !(await page.isVisible('button[aria-label="Close image"]')) && (await page.isVisible('#case-title')));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1200);
  check('Esc closes case study', !(await page.isVisible('#case-title')));

  // Contact
  await scrollTo(page, 'contact');
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${OUT}/d-18-contact.png` });
  const mailto = await page.getAttribute('#contact a[href^="mailto:"]', 'href');
  check('contact: mailto link', mailto === 'mailto:maryamsameh61@gmail.com', mailto);

  // Keyboard shortcuts
  await page.keyboard.press('?');
  await page.waitForTimeout(400);
  check('shortcut ?: dialog', await page.isVisible('#shortcuts-title'));
  await page.keyboard.press('Escape');
  await page.keyboard.press('4');
  await page.waitForTimeout(1800);
  const labTop = await page.evaluate(() => document.getElementById('lab').getBoundingClientRect().top);
  check('shortcut 4: jumps to lab', Math.abs(labTop) < 120, `${labTop}`);

  // Sound toggle
  await page.click('header button[aria-pressed]');
  await page.waitForTimeout(300);
  check('sound toggle on', (await page.getAttribute('header button[aria-pressed]', 'aria-pressed')) === 'true');
  check('sound preference persisted', (await page.evaluate(() => sessionStorage.getItem('frontier:sound'))) === 'on');
  await page.click('header button[aria-pressed]');

  // Menu
  await page.click('button[aria-label="Open navigation"]');
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/d-19-menu.png` });
  await page.click('#site-menu >> text=The Developer OS');
  await page.waitForTimeout(1800);
  check('menu navigates', Math.abs(await page.evaluate(() => document.getElementById('os').getBoundingClientRect().top)) < 120);

  // Back to top
  await page.click('button[aria-label="Back to top"]');
  await page.waitForTimeout(2000);
  check('back to top', (await page.evaluate(() => window.scrollY)) < 50);

  // Reload in same session: intro skipped
  await page.reload();
  await page.waitForTimeout(2500);
  check('return visit skips intro', !(await page.isVisible('text=Enter without sound')));
  done();
  await ctx.close();
}

async function mobile(browser) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  const done = watch(page, 'mobile');
  await page.goto(BASE);
  await enter(page);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/m-01-hero.png` });
  let worst = 0;
  for (const id of ['portal', 'universe', 'os', 'lab', 'galaxy', 'contact']) {
    await scrollTo(page, id);
    await page.waitForTimeout(id === 'universe' ? 2500 : 600);
    worst = Math.max(worst, await overflow(page));
    await page.screenshot({ path: `${OUT}/m-${id}.png` });
  }
  check('no horizontal overflow (mobile)', worst <= 0, `${worst}px`);
  await scrollTo(page, 'os');
  await page.tap('ul[aria-label="Applications"] >> text=TERMINAL.exe');
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/m-os-terminal.png` });
  check('mobile: terminal opens as sheet', ((await page.locator('[role="dialog"][aria-label="TERMINAL.exe"]').boundingBox())?.width ?? 0) > 330);
  await page.tap('[role="dialog"][aria-label="TERMINAL.exe"] button:has-text("whoami")');
  await page.waitForTimeout(300);
  check('mobile: terminal chip runs command', (await page.textContent('[role="dialog"][aria-label="TERMINAL.exe"] [role="log"]')).includes('Mariem Sameh Salah'));
  await page.tap('button[aria-label="Close TERMINAL.exe"]');
  await scrollTo(page, 'lab');
  await page.tap('#lab-tab-database');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/m-lab-db.png` });
  await scrollTo(page, 'world-quran-similarities');
  await page.screenshot({ path: `${OUT}/m-world-2.png` });
  await page.tap('#world-quran-similarities >> text=Open case study');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/m-case.png` });
  check('mobile: case study opens', await page.isVisible('#case-title'));
  await page.tap('button[aria-label="Close case study"]');
  await page.waitForTimeout(1200);
  await page.tap('button[aria-label="Open navigation"]');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/m-menu.png` });
  done();
  await ctx.close();
}

async function reducedMotion(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const done = watch(page, 'reduced-motion');
  await page.goto(BASE);
  await page.waitForSelector('text=Enter without sound', { timeout: 15000 });
  await page.screenshot({ path: `${OUT}/r-intro.png` });
  await page.click('text=Enter without sound');
  await page.waitForTimeout(800);
  await scrollTo(page, 'galaxy');
  const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity === '0').length);
  check('reduced motion: all content visible', hidden === 0, `${hidden} hidden`);
  check('reduced motion: no smooth-scroll hijack', !(await page.evaluate(() => document.documentElement.classList.contains('lenis'))));
  await page.screenshot({ path: `${OUT}/r-galaxy.png` });
  done();
  await ctx.close();
}

async function noWebgl() {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--disable-webgl', '--disable-3d-apis'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const done = watch(page, 'no-webgl');
  await page.goto(BASE + '#universe');
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${OUT}/n-universe.png` });
  check('no WebGL: fallback orbit shown, no canvas', (await page.locator('#universe canvas').count()) === 0);
  await page.click('nav[aria-label="Universe destinations"] >> text=Education');
  await page.waitForTimeout(1500);
  check('no WebGL: navigation still works', await page.isVisible('[role="dialog"][aria-label="EDUCATION.exe"]'));
  done();
  await browser.close();
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--ignore-gpu-blocklist', '--use-angle=d3d11'] });
try {
  if (!only || only === 'desktop') await desktop(browser);
  if (!only || only === 'mobile') await mobile(browser);
  if (!only || only === 'reduced') await reducedMotion(browser);
} finally {
  await browser.close();
}
if (!only || only === 'nowebgl') await noWebgl();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
