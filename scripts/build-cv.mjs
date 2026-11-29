// Renders cv-source/cv.html to public/cv/Mariem-Sameh-CV.pdf (A4, one page) with the installed Chrome.
// Usage: npm run cv
import { chromium } from 'playwright-core';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const src = join(process.cwd(), 'cv-source', 'cv.html');
const out = join(process.cwd(), 'public', 'cv', 'Mariem-Sameh-CV.pdf');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage();
await page.goto(pathToFileURL(src).href);
await page.evaluate(() => document.fonts.ready);
const { h, a4 } = await page.evaluate(() => ({ h: document.body.scrollHeight, a4: Math.round((297 * 96) / 25.4) }));
if (h > a4) console.warn(`Warning: content is ${h - a4}px taller than one A4 page; tighten the text or spacing.`);
await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`CV written to ${out}${h <= a4 ? ' (1 page)' : ''}`);
