// Browser walk-through of the whole tool. Needs Playwright (not installed by this
// project): run `npm run test:e2e` on a machine that has it.
//
// Starts its own copy of the server with a throwaway counter file, then checks
// that every post tags Sen. Wyden on each platform, the copy buttons, the
// counter and the fallback when no shared counter is available.

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8000 + Math.floor(Math.random() * 1000);
const BASE = `http://localhost:${PORT}`;

const { senator } = JSON.parse(await readFile(path.join(ROOT, 'data', 'senator.json'), 'utf8'));
const { posts } = JSON.parse(await readFile(path.join(ROOT, 'data', 'posts.json'), 'utf8'));
const FIRST = 'or-asap-poll';
const STORY = posts.filter((p) => p.category === 'Share your story').map((p) => p.id);

const tmp = await mkdtemp(path.join(tmpdir(), 'or-asap-social-'));
const server = spawn(process.execPath, [path.join(ROOT, 'server', 'server.js')], {
  env: { ...process.env, PORT: String(PORT), COUNTS_FILE: path.join(tmp, 'counts.json') },
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 800));

const browser = await chromium.launch();
let failed = false;
const step = async (name, fn) => {
  try {
    await fn();
    console.log(`ok    ${name}`);
  } catch (err) {
    failed = true;
    console.log(`FAIL  ${name}\n      ${err.message.split('\n')[0]}`);
  }
};
const clean = (text) => text.replace(/\s+/g, ' ').trim();

try {
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // The licensed brand font files are left out of the repository on purpose,
  // so those are the only files allowed to be missing.
  page.on('response', (r) => {
    if (r.status() >= 400 && !/\/assets\/fonts\//.test(r.url())) errors.push(`${r.status()} ${r.url()}`);
  });
  const previewText = () => page.textContent('.preview__text');

  await page.goto(BASE);
  await page.waitForSelector('.post-card');

  await step('the page says who every post tags, with no ZIP code step', async () => {
    assert.match(clean(await page.textContent('#target-card')), /Every post tags.*Sen\. Ron Wyden.*U\.S\. Senate, Oregon.*Ranking Member, Senate Finance Committee/);
    assert.equal(await page.locator('input').count(), 0, 'nothing to fill in');
    assert.equal(await page.locator('[data-howto]').count(), 2);
    assert.match(await page.textContent('h1'), /Wyden/);
  });

  await step('every card tags Sen. Wyden and asks to get ASAP across the finish line', async () => {
    const cards = await page.locator('.post-card__text').allTextContents();
    assert.equal(cards.length, posts.length);
    for (const text of cards) {
      assert.ok(text.includes(`@${senator.x}`), `tagged: ${text.slice(0, 60)}`);
      assert.match(text, /ASAP across the finish line/);
      assert.doesNotMatch(text, /\{\{|\[your senator\]/);
    }
    const badges = await page.locator('.post-card .alz-badge--neutral').allTextContents();
    assert.ok(badges.every((b) => b === 'Tags Sen. Wyden'));
  });

  await step('filters narrow the library', async () => {
    await page.click('[data-filter="Share your story"]');
    assert.equal(await page.locator('.post-card').count(), STORY.length);
    await page.click('[data-filter="All"]');
    assert.equal(await page.locator('.post-card').count(), posts.length);
  });

  await page.click(`[data-open-btn="${FIRST}"]`);
  await page.waitForSelector('.steps');

  await step('X: the handle in the text and a click-to-post link', async () => {
    assert.ok((await previewText()).includes(`@${senator.x}`));
    assert.match(clean(await page.textContent('.tagging')), new RegExp(`Sen\\. Ron Wyden\\s*@${senator.x}`));
    assert.match(await page.textContent('.preview__meta'), /of 280 characters/);
    assert.equal(await page.locator('.preview__meta.is-over').count(), 0);
    const href = await page.getAttribute('.steps [data-action="open"]', 'href');
    assert.ok(href.startsWith('https://x.com/intent/post?text='));
    assert.ok(decodeURIComponent(href).includes(`@${senator.x}`));
    assert.match(await page.textContent('#modal-how'), /including the tag for Sen\. Ron Wyden/);
  });

  await step('X: the image is copied to the clipboard', async () => {
    await page.click('.steps [data-action="copy-image"]');
    await page.waitForSelector('.step.is-done');
    const types = await page.evaluate(async () => (await navigator.clipboard.read()).flatMap((i) => i.types));
    assert.deepEqual(types, ['image/png']);
  });

  await step('Facebook: his name in the text, copied to the clipboard, his Page in the directions', async () => {
    await page.click('[data-platform="facebook"]');
    assert.match(await previewText(), /Sen\. Ron Wyden, Oregonians are counting on you/);
    assert.doesNotMatch(await previewText(), /@/);
    await page.click('.steps [data-action="copy-text"]');
    await page.waitForSelector('.step.is-done');
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await previewText());
    assert.ok(await page.getAttribute('.steps [data-action="download-image"]', 'download'));
    assert.match(await page.textContent('#modal-how'), /Tag Sen\. Wyden/);
    assert.equal(await page.getAttribute('.tag-helper a', 'href'), `https://www.facebook.com/${senator.fb}`);
  });

  await step('LinkedIn: click-to-post link carries the text', async () => {
    await page.click('[data-platform="linkedin"]');
    const href = await page.getAttribute('.steps [data-action="open"]', 'href');
    assert.ok(href.startsWith('https://www.linkedin.com/feed/?shareActive=true&text='));
    assert.match(decodeURIComponent(href), /Sen\. Ron Wyden/);
    assert.match(await page.textContent('#modal-how'), /Tag Sen\. Wyden/);
  });

  await step('Bluesky: last tab, click-to-post link, his handle in the text', async () => {
    const tabs = await page.locator('#platforms [data-platform]').evaluateAll((els) => els.map((el) => el.dataset.platform));
    assert.deepEqual(tabs, ['x', 'facebook', 'linkedin', 'instagram', 'bluesky']);
    await page.click('[data-platform="bluesky"]');
    assert.ok((await previewText()).includes(`@${senator.bsky}`));
    assert.match(await page.textContent('.preview__meta'), /of 300 characters/);
    assert.equal(await page.locator('.preview__meta.is-over').count(), 0);
    const href = await page.getAttribute('.steps [data-action="open"]', 'href');
    assert.ok(href.startsWith('https://bsky.app/intent/compose?text='));
    assert.ok(decodeURIComponent(href).includes(`@${senator.bsky}`));
    assert.match(await page.textContent('#modal-how'), /Check the tag and post/);
  });

  await step('Instagram: caption copy with his handle, and image download', async () => {
    await page.click('[data-platform="instagram"]');
    assert.ok((await previewText()).includes(`@${senator.ig}`));
    assert.equal(await page.locator('.steps [data-action="copy-text"]').count(), 1);
    assert.equal(await page.locator('.steps [data-action="download-image"]').count(), 1);
  });

  await step('phone directions differ from computer directions', async () => {
    const before = await page.textContent('.steps');
    await page.click('[data-device="phone"]');
    assert.notEqual(await page.textContent('.steps'), before);
    assert.match(await page.textContent('.steps'), /Touch and hold/);
    await page.click('[data-device="computer"]');
  });

  await step('confirming adds one to the shared counter, once', async () => {
    await page.click('[data-platform="x"]');
    await page.evaluate(() => document.querySelector('.steps [data-action="copy-image"]').click());
    await page.waitForSelector('[data-action="confirm"]:not([disabled])');
    await page.click('[data-action="confirm"]');
    await page.waitForSelector('.cheer');
    const counter = await (await fetch(`${BASE}/api/counter?detail`)).json();
    assert.equal(counter.counts[FIRST], 1);
    assert.equal(counter.byPlatform[FIRST].x, 1);
    await page.click('.cheer [data-platform="facebook"]');
    await page.click('[data-platform="x"]');
    assert.equal(await page.locator('[data-action="confirm"]').count(), 0, 'cannot count X twice');
  });

  await step('the library card shows the celebration', async () => {
    await page.click('#modal-close');
    assert.match(await page.textContent(`[data-chip="${FIRST}"]`), /Shared 1 time/);
  });

  await step('the counter refuses a post it does not know', async () => {
    const res = await fetch(`${BASE}/api/counter`, { method: 'POST', body: JSON.stringify({ postId: 'asap-poll', platform: 'x' }) });
    assert.equal(res.status, 400, 'the national library\'s post ids are not counted here');
  });

  const textOnly = posts.find((p) => !p.image);
  if (textOnly) {
    await step('posts with no graphic invite the advocate to add their own photo', async () => {
      await page.click(`[data-open-btn="${textOnly.id}"]`);
      assert.match(await page.textContent('#modal-post'), /Add a photo of your own/);
      assert.match(await page.textContent('#modal-how'), /Add a photo of your own/);
      await page.click('[data-platform="instagram"]');
      assert.match(await page.textContent('#modal-how'), /Choose a photo of your own/);
      await page.click('#modal-close');
    });
  }

  await step('every post opens on every platform within the length limits', async () => {
    for (const post of posts) {
      await page.click(`[data-open-btn="${post.id}"]`);
      await page.waitForSelector('.steps');
      for (const platform of ['x', 'facebook', 'linkedin', 'instagram', 'bluesky']) {
        await page.click(`#tab-${platform}`);
        const text = await previewText();
        assert.match(text, /Wyden|wyden/, `${post.id} on ${platform} tags him`);
        assert.match(text, /ASAP across the finish line/, `${post.id} on ${platform} makes the ask`);
        assert.equal(await page.locator('.preview__meta.is-over').count(), 0, `${post.id} fits ${platform}`);
        assert.ok((await page.locator('.steps .step').count()) >= 3);
      }
      await page.click('#modal-close');
    }
  });

  await step('the posts are shuffled on each visit, with a story post near the top', async () => {
    const order = async (viewport) => {
      const p = await (await browser.newContext(viewport ? { viewport } : {})).newPage();
      await p.goto(BASE);
      await p.waitForSelector('.post-card');
      const ids = await p.locator('[data-open-btn]').evaluateAll((els) => els.map((el) => el.dataset.openBtn));
      // Filtering and redrawing the grid keeps the same order within a visit.
      await p.click('[data-filter="Take action"]');
      await p.click('[data-filter="All"]');
      const again = await p.locator('[data-open-btn]').evaluateAll((els) => els.map((el) => el.dataset.openBtn));
      await p.context().close();
      assert.deepEqual(again, ids, 'the order holds still during a visit');
      return ids;
    };
    const wide = { width: 1360, height: 900 };
    const visits = [await order(wide), await order(wide), await order(wide), await order(wide)];
    // The page is 3 cards across here, so the first 2 rows are the first 6 cards.
    for (const visit of visits) assert.ok(visit.slice(0, 6).some((id) => STORY.includes(id)), 'a story post is in the first 2 rows');
    // On a phone the cards are 1 across, so a story post is one of the first 2.
    const phoneIds = await order({ width: 390, height: 800 });
    assert.ok(phoneIds.slice(0, 2).some((id) => STORY.includes(id)), 'a story post is in the first 2 cards on a phone');
    assert.ok(new Set(visits.map((v) => v.join())).size > 1, 'different visits get different orders');
  });

  await step('a link with #post= opens that post ready to go', async () => {
    const fresh = await (await browser.newContext()).newPage();
    await fresh.goto(`${BASE}/#post=or-asap-gap`);
    await fresh.waitForSelector('.steps');
    assert.match(clean(await fresh.textContent('.preview__text')), new RegExp(`@${senator.x}, as Ranking Member of the Senate Finance Committee, please help get ASAP across the finish line\\. #ASAPAct`));
    await fresh.context().close();
  });

  await step('without a shared counter the tool still works, with honest wording', async () => {
    const solo = await (await browser.newContext()).newPage();
    await solo.route('**/api/counter', (route) => route.fulfill({ status: 404, body: 'Not found' }));
    await solo.goto(`${BASE}/#post=or-asap-gap`);
    await solo.waitForSelector('.steps');
    await solo.click('[data-platform="facebook"]');
    await solo.click('.steps [data-action="copy-text"]');
    await solo.click('[data-action="confirm"]');
    await solo.waitForSelector('.cheer');
    await solo.click('#modal-close');
    assert.match(await solo.textContent('[data-chip="or-asap-gap"]'), /You shared this/);
    await solo.context().close();
  });

  await step('no errors in the browser', async () => {
    assert.deepEqual(errors, []);
  });
} finally {
  await browser.close();
  server.kill();
  await rm(tmp, { recursive: true, force: true });
}

process.exit(failed ? 1 : 0);
