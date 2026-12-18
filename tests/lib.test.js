// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { renderPost, mentionFor, fullTitle, shortTitle, xLength, X_LIMIT, blueskyLength, BLUESKY_LIMIT, templateFor, tooLong, SENATOR_PLACEHOLDER } from '../js/lib/posttext.js';
import { PLATFORMS, PLATFORM_ORDER, shareUrl, buildSteps } from '../js/lib/platforms.js';
import { postCounter, movementMessage, nextMilestone, thankYou, neverDecrease } from '../js/lib/celebrate.js';
import { arrangePosts } from '../js/lib/order.js';

const sen = { id: 'A1', name: 'Ada One', last: 'One', title: 'Sen.', state: 'Zedland', x: 'SenOne', fb: 'SenatorOne', ig: 'sen.one', bsky: 'one.senate.gov', li: null };
const bare = { id: 'B2', name: 'Bo Two', last: 'Two', title: 'Sen.', x: null, fb: null, ig: null, bsky: null, li: null };
const post = { id: 'p', text: 'Thank you {{senator}} for listening. #ENDALZ' };

const readJson = async (file) => JSON.parse(await readFile(new URL(`../${file}`, import.meta.url), 'utf8'));

test('each platform gets the right kind of tag', () => {
  assert.deepEqual(mentionFor(sen, 'x'), { text: '@SenOne', live: true });
  assert.deepEqual(mentionFor(sen, 'instagram'), { text: '@sen.one', live: true });
  assert.deepEqual(mentionFor(sen, 'bluesky'), { text: '@one.senate.gov', live: true });
  // Facebook and LinkedIn only make a tag when the advocate picks the account.
  assert.deepEqual(mentionFor(sen, 'facebook'), { text: 'Sen. Ada One', live: false });
  assert.deepEqual(mentionFor(sen, 'linkedin'), { text: 'Sen. Ada One', live: false });
  // With no account on file the name is written out everywhere.
  for (const platform of PLATFORM_ORDER) assert.deepEqual(mentionFor(bare, platform), { text: 'Sen. Bo Two', live: false });
  assert.equal(fullTitle(sen), 'Sen. Ada One');
  assert.equal(shortTitle(sen), 'Sen. One');
});

test('post text is filled in per platform', () => {
  assert.equal(renderPost(post, sen, 'x').text, 'Thank you @SenOne for listening. #ENDALZ');
  assert.equal(renderPost(post, sen, 'facebook').text, 'Thank you Sen. Ada One for listening. #ENDALZ');
  assert.equal(renderPost(post, sen, 'bluesky').text, 'Thank you @one.senate.gov for listening. #ENDALZ');
  const { segments } = renderPost(post, sen, 'x');
  assert.deepEqual(segments.map((s) => s.text), ['Thank you ', '@SenOne', ' for listening. #ENDALZ']);
  assert.equal(segments[1].member, sen);
  assert.equal(segments[1].live, true);
  // A post may tag the senator more than once.
  assert.equal(renderPost({ text: '{{senator}} and again {{senator}}.' }, sen, 'instagram').text, '@sen.one and again @sen.one.');
  // Without the senator on file a visible placeholder shows instead of a blank.
  assert.equal(renderPost(post, null, 'x').text, `Thank you ${SENATOR_PLACEHOLDER} for listening. #ENDALZ`);
});

test('platform-specific wording wins when present', () => {
  const p = { ...post, textByPlatform: { x: 'Short {{senator}}' } };
  assert.equal(renderPost(p, sen, 'x').text, 'Short @SenOne');
  assert.equal(renderPost(p, sen, 'facebook').text, 'Thank you Sen. Ada One for listening. #ENDALZ');
  assert.equal(templateFor(p, 'bluesky'), 'Short {{senator}}', 'the short X wording is used on Bluesky');
  assert.equal(templateFor({ ...p, textByPlatform: { x: 'Short.', bluesky: 'Its own.' } }, 'bluesky'), 'Its own.');
});

test('a written-out name is shortened when a post would run over the limit', () => {
  const filler = 'a'.repeat(X_LIMIT - 'Sen. Two'.length - 1);
  const tight = { text: `${filler} {{senator}}` };
  assert.equal(renderPost(tight, bare, 'x').text, `${filler} Sen. Two`);
  assert.equal(xLength(renderPost(tight, bare, 'x').text), X_LIMIT);
  // Platforms with no limit keep the full name, and a tag is never shortened.
  assert.equal(renderPost(tight, bare, 'facebook').text, `${filler} Sen. Bo Two`);
  assert.equal(renderPost(post, bare, 'x').text, 'Thank you Sen. Bo Two for listening. #ENDALZ');
  assert.equal(tooLong('a'.repeat(281), 'x'), true);
  assert.equal(tooLong('a'.repeat(281), 'bluesky'), false);
  assert.equal(tooLong('a'.repeat(301), 'bluesky'), true);
  assert.equal(tooLong('a'.repeat(5000), 'facebook'), false);
});

test('X length counts links as 23 and emoji as 2', () => {
  assert.equal(xLength('hello'), 5);
  assert.equal(xLength('see https://example.org/a/very/long/address/indeed/yes'), 4 + 23);
  assert.equal(xLength('💜'), 2);
  assert.equal(blueskyLength('abc'), 3);
});

test('share links carry the text for X, LinkedIn and Bluesky only', () => {
  const text = "Alzheimer's & more @SenOne #ENDALZ";
  assert.equal(shareUrl('x', text), 'https://x.com/intent/post?text=Alzheimer%27s%20%26%20more%20%40SenOne%20%23ENDALZ');
  assert.ok(shareUrl('linkedin', text).startsWith('https://www.linkedin.com/feed/?shareActive=true&text=Alzheimer%27s'));
  assert.equal(shareUrl('bluesky', "Alzheimer's & more #ENDALZ"), 'https://bsky.app/intent/compose?text=Alzheimer%27s%20%26%20more%20%23ENDALZ');
  assert.equal(shareUrl('facebook', text), 'https://www.facebook.com/');
  assert.equal(shareUrl('instagram', text), 'https://www.instagram.com/');
  for (const key of PLATFORM_ORDER) assert.ok(PLATFORMS[key].name);
});

test('every platform and device produces steps that end with the confirm button', () => {
  for (const senator of [sen, bare]) {
    for (const platform of PLATFORM_ORDER) {
      for (const device of ['computer', 'phone']) {
        for (const hasImage of [true, false]) {
          for (const canCopyImage of [true, false]) {
            const result = buildSteps({ platform, device, hasImage, canCopyImage, senator, pasteKeys: ['Ctrl', 'V'] });
            assert.equal(result.available, true);
            const last = result.steps[result.steps.length - 1];
            assert.equal(last.actions[0].action, 'confirm');
            const actions = result.steps.flatMap((s) => (s.actions || []).map((a) => a.action));
            assert.ok(actions.includes('open'), `${platform} has an open button`);
            // Platforms without click-to-post must copy the text for the advocate.
            if (platform === 'facebook' || platform === 'instagram') assert.ok(actions.includes('copy-text'));
            // An image always comes with a way to get it.
            if (hasImage) assert.ok(actions.includes('download-image') || actions.includes('copy-image'));
            if (!hasImage) assert.ok(!actions.includes('download-image') && !actions.includes('copy-image'));
            // A post with no graphic invites the advocate's own photo on every platform.
            const titles = result.steps.map((s) => s.title);
            assert.equal(titles.some((title) => /photo of your own/.test(title)), !hasImage, `${platform} ${device} own-photo step`);
            if (device === 'phone') assert.ok(!actions.includes('copy-image'), 'phones save the image instead of copying it');
            const html = result.steps.map((s) => s.title + s.html).join(' ');
            assert.ok(!/undefined|null|\[object/.test(html), `${platform} ${device} directions have no gaps`);
            assert.ok(!/your members|members of Congress are|representative/i.test(html), `${platform} directions talk about the senator only`);
          }
        }
      }
    }
  }
});

test('the directions name the senator and say how the tag is made', () => {
  const titles = (platform, senator = sen) => buildSteps({ platform, device: 'computer', hasImage: true, canCopyImage: true, senator, pasteKeys: ['Ctrl', 'V'] }).steps.map((s) => s.title);
  const html = (platform, senator = sen) => buildSteps({ platform, device: 'computer', hasImage: true, canCopyImage: true, senator, pasteKeys: ['Ctrl', 'V'] }).steps.map((s) => s.html).join(' ');

  assert.deepEqual(titles('x'), ['Copy the image', 'Open X with your post already written', 'Add the image', 'Check the tag and post', 'Come back and celebrate']);
  assert.ok(html('x').includes('@SenOne'));
  assert.ok(html('x', bare).includes('We do not have an X handle on file for Sen. Bo Two'));

  // Facebook and LinkedIn: the advocate turns the name into a tag by hand.
  assert.ok(titles('facebook').includes('Tag Sen. One'));
  assert.ok(html('facebook').includes('https://www.facebook.com/SenatorOne'));
  assert.ok(html('facebook', bare).includes('we do not have an official Facebook Page on file'));
  assert.ok(titles('linkedin').includes('Tag Sen. One'));
  assert.ok(html('linkedin', { ...sen, li: 'https://www.linkedin.com/in/sen-one/' }).includes('linkedin.com/in/sen-one'));

  // Bluesky: with a handle on file the post carries the tag, and the advocate checks it.
  assert.deepEqual(titles('bluesky'), ['Copy the image', 'Open Bluesky with your post already written', 'Add the image', 'Check the tag and post', 'Come back and celebrate']);
  assert.ok(html('bluesky').includes('@one.senate.gov'));
  // Without one, the advocate tags by hand, as on LinkedIn.
  assert.deepEqual(titles('bluesky', bare), ['Copy the image', 'Open Bluesky with your post already written', 'Add the image', 'Tag Sen. Two', 'Post', 'Come back and celebrate']);

  assert.ok(html('instagram').includes('with the Instagram tag for Sen. One already in it'));
  assert.ok(html('instagram', bare).includes('We do not have an Instagram handle on file'));
});

test('instructions escape the senator\'s name', () => {
  const odd = { ...sen, name: 'Ada <b>One</b>' };
  for (const platform of PLATFORM_ORDER) {
    const html = buildSteps({ platform, device: 'computer', hasImage: false, canCopyImage: false, senator: odd }).steps.map((s) => s.html).join('');
    assert.ok(!html.includes('<b>One</b>'), platform);
  }
  const html = buildSteps({ platform: 'facebook', device: 'computer', hasImage: false, canCopyImage: false, senator: odd }).steps.map((s) => s.html).join('');
  assert.ok(html.includes('&lt;b&gt;One&lt;/b&gt;'));
});

test('the counter is always upbeat', () => {
  const cold = ['🥶', '❄', '😢', '😞', '☹', '😭', '💔', '🧊'];
  for (const local of [false, true]) {
    for (const n of [0, 1, 2, 9, 10, 24, 25, 99, 100, 499, 500, 999, 1000, 123456, -5, NaN]) {
      const all = [postCounter(n, { local }), movementMessage(n, { local })].map((o) => JSON.stringify(o)).join(' ') + thankYou(n, { local });
      for (const sad of cold) assert.ok(!all.includes(sad));
      assert.ok(postCounter(n, { local }).count >= 0);
      assert.ok(postCounter(n, { local }).emoji);
    }
  }
  assert.equal(postCounter(0).label, 'Be the first to share this');
  assert.equal(postCounter(1).label, 'Shared 1 time');
  assert.equal(postCounter(1234).label, 'Shared 1,234 times');
});

test('milestones always lie ahead and counts never go down', () => {
  for (const n of [0, 4, 5, 99, 100, 99999, 100000, 250001]) {
    const m = nextMilestone(n);
    assert.ok(m.goal > n);
    assert.ok(m.remaining > 0);
    assert.ok(m.percent >= 6 && m.percent <= 100);
  }
  assert.equal(neverDecrease(10, 7), 10);
  assert.equal(neverDecrease(10, 12), 12);
  assert.equal(neverDecrease(undefined, 3), 3);
});

test('posts follow the shuffle and one story post lands near the top', () => {
  const posts = [
    { id: 'a', category: 'Take action' },
    { id: 'b', category: 'Take action' },
    { id: 's1', category: 'Share your story' },
    { id: 'c', category: 'Take action' },
    { id: 's2', category: 'Share your story' },
    { id: 'd', category: 'Take action' },
    { id: 'e', category: 'Take action' },
    { id: 'f', category: 'Take action' },
  ];
  const rank = new Map([['a', 0.9], ['b', 0.1], ['s1', 0.95], ['c', 0.5], ['s2', 0.99], ['d', 0.2], ['e', 0.3], ['f', 0.4]]);
  assert.deepEqual(arrangePosts(posts, rank).map((p) => p.id), ['b', 'd', 'e', 'f', 'c', 'a', 's1', 's2'], 'the shuffle alone decides the order');
  assert.deepEqual(arrangePosts(posts, null).map((p) => p.id), posts.map((p) => p.id), 'with no shuffle the file order is kept');
  // The list handed in is not changed.
  arrangePosts(posts, rank, { featuredCategory: 'Share your story', slots: 6, spot: 0.5 });
  assert.deepEqual(posts.map((p) => p.id), ['a', 'b', 's1', 'c', 's2', 'd', 'e', 'f']);

  // The first story post in shuffle order takes the slot that `spot` picks.
  const featured = (slots, spot) => arrangePosts(posts, rank, { featuredCategory: 'Share your story', slots, spot }).map((p) => p.id);
  assert.deepEqual(featured(6, 0), ['s1', 'b', 'd', 'e', 'f', 'c', 'a', 's2']);
  assert.deepEqual(featured(6, 0.5), ['b', 'd', 'e', 's1', 'f', 'c', 'a', 's2']);
  assert.deepEqual(featured(6, 0.9999999), ['b', 'd', 'e', 'f', 'c', 's1', 'a', 's2']);
  assert.deepEqual(featured(2, 0.9), ['b', 's1', 'd', 'e', 'f', 'c', 'a', 's2'], 'two slots on a phone');

  for (let run = 0; run < 200; run++) {
    const random = new Map(posts.map((p) => [p.id, Math.random()]));
    const order = arrangePosts(posts, random, { featuredCategory: 'Share your story', slots: 6, spot: Math.random() });
    assert.equal(order.length, posts.length);
    assert.equal(new Set(order.map((p) => p.id)).size, posts.length);
    assert.ok(order.slice(0, 6).some((p) => p.category === 'Share your story'), 'a story post is in the first two rows');
  }
  // A category nobody uses changes nothing.
  assert.deepEqual(arrangePosts(posts, rank, { featuredCategory: 'Nope', slots: 6, spot: 0 }).map((p) => p.id), arrangePosts(posts, rank).map((p) => p.id));
});

test('the shipped senator file is complete', async () => {
  const file = await readJson('data/senator.json');
  const s = file.senator;
  assert.match(file.asOf, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(s.name, 'Ron Wyden');
  assert.equal(s.last, 'Wyden');
  assert.equal(s.title, 'Sen.');
  assert.equal(s.state, 'Oregon');
  for (const kind of ['x', 'fb', 'ig', 'bsky']) {
    assert.ok(s[kind] === null || /^[A-Za-z0-9._-]+$/.test(s[kind]), `${kind} is an account name with no @ sign or address`);
  }
  assert.ok(s.li === null || /^https:\/\/(www\.)?linkedin\.com\//.test(s.li));
  assert.ok(s.x, 'an X account is on file, so X posts carry a real tag');
});

test('every shipped post tags the senator, makes the ask, and fits each platform', async () => {
  const { senator } = await readJson('data/senator.json');
  const { posts } = await readJson('data/posts.json');
  assert.ok(posts.length >= 10);

  const ids = posts.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'post ids are unique');
  assert.ok(posts.some((p) => p.category === 'Share your story'), 'the featured category has a post');

  // The posts must still fit if an account is taken off file and the name is written out.
  const unlisted = { ...senator, x: null, ig: null, bsky: null };

  for (const p of posts) {
    assert.match(p.id, /^[a-z0-9-]+$/);
    assert.ok(p.title && p.category, `${p.id} has a title and a category`);
    if (p.image) {
      await readFile(new URL(`../${p.image}`, import.meta.url));
      assert.ok(p.imageAlt, `${p.id} describes its image`);
    }
    for (const key of Object.keys(p.textByPlatform || {})) assert.ok(PLATFORM_ORDER.includes(key), `${p.id}: ${key} is a platform`);
    assert.ok(!/[\u2014\u2013]/.test(JSON.stringify(p)), `${p.id} uses no long dashes`);

    for (const platform of PLATFORM_ORDER) {
      const template = templateFor(p, platform);
      assert.ok(template.includes('{{senator}}'), `${p.id} tags the senator on ${platform}`);
      assert.ok(!template.trimStart().startsWith('{{senator}}'), `${p.id} does not open with the tag on ${platform}`);

      const { text, segments } = renderPost(p, senator, platform);
      assert.ok(!/\{\{|\}\}/.test(text), `${p.id} has no unfilled token on ${platform}`);
      assert.ok(segments.some((s) => s.member), `${p.id} carries the tag on ${platform}`);
      // The ask: help get ASAP across the finish line.
      assert.match(text, /ASAP across the finish line/, `${p.id} asks to get ASAP across the finish line on ${platform}`);
      assert.doesNotMatch(text, /year-end|package/i, `${p.id} no longer names the year-end package on ${platform}`);
      assert.match(text, /#ASAPAct/, `${p.id} carries the hashtag on ${platform}`);
      // Nothing written for the national library's House ask is left behind.
      assert.ok(!/representative|Speaker|House leadership|\bRep\.|urge/i.test(text), `${p.id} has no House wording on ${platform}`);

      for (const who of [senator, unlisted]) {
        const built = renderPost(p, who, platform).text;
        if (platform === 'x') assert.ok(xLength(built) <= X_LIMIT, `${p.id} is ${xLength(built)} characters on X`);
        if (platform === 'bluesky') assert.ok(blueskyLength(built) <= BLUESKY_LIMIT, `${p.id} is ${blueskyLength(built)} characters on Bluesky`);
      }
    }
    if (senator.x) assert.ok(renderPost(p, senator, 'x').text.includes(`@${senator.x}`), `${p.id} tags @${senator.x} on X`);
    if (senator.ig) assert.ok(renderPost(p, senator, 'instagram').text.includes(`@${senator.ig}`), `${p.id} tags @${senator.ig} on Instagram`);
    if (senator.bsky) assert.ok(renderPost(p, senator, 'bluesky').text.includes(`@${senator.bsky}`), `${p.id} tags @${senator.bsky} on Bluesky`);
    assert.ok(renderPost(p, senator, 'facebook').text.includes('Sen. Ron Wyden'), `${p.id} names him on Facebook`);
  }
});
