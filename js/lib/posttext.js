// Filling a post with Sen. Wyden's tag, platform by platform.
// Pure functions only (no page access), so they can be unit tested.

export const SENATOR_TOKEN = '{{senator}}';
export const SENATOR_PLACEHOLDER = '[your senator]';
export const X_LIMIT = 280;
export const BLUESKY_LIMIT = 300;

/** "Sen. Ron Wyden" */
export function fullTitle(member) {
  return `${member.title} ${member.name}`;
}

/** "Sen. Wyden": the short way to write him out. */
export function shortTitle(member) {
  const last = member.last || String(member.name).trim().split(/\s+/).pop();
  return `${member.title} ${last}`;
}

/**
 * How the senator appears in the post on one platform.
 *
 * X, Instagram and Bluesky turn "@handle" into a real tag on their own, so we
 * write the handle. Facebook and LinkedIn only create a tag when the person
 * picks the account from the platform's own list while typing, so we write his
 * name and the instructions walk the advocate through tagging.
 *
 * Returns { text, live } where live is true when the text will become a tag by itself.
 */
export function mentionFor(member, platform) {
  if (platform === 'x' && member.x) return { text: `@${member.x}`, live: true };
  if (platform === 'instagram' && member.ig) return { text: `@${member.ig}`, live: true };
  if (platform === 'bluesky' && member.bsky) return { text: `@${member.bsky}`, live: true };
  return { text: fullTitle(member), live: false };
}

/** The wording used for a post on a platform, before the tag is filled in. */
export function templateFor(post, platform) {
  const byPlatform = post.textByPlatform || {};
  // Bluesky posts are short like X posts, so a post's X wording is used there too
  // unless it has wording of its own.
  const short = platform === 'bluesky' ? byPlatform.bluesky || byPlatform.x : byPlatform[platform];
  return short || post.text || '';
}

/** Length the way Bluesky counts it: each visible character is one. */
export function blueskyLength(text) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)].length;
  }
  return [...text].length;
}

/**
 * Length the way X counts it: links count as 23 characters and most emoji as 2.
 * Close enough to warn an advocate before they hit the limit.
 */
export function xLength(text) {
  const withoutLinks = text.replace(/https?:\/\/\S+/g, 'x'.repeat(23));
  let length = 0;
  for (const ch of withoutLinks) {
    length += ch.codePointAt(0) > 0xffff ? 2 : 1;
  }
  return length;
}

/** True when a finished post is over the limit for its platform. */
export function tooLong(text, platform) {
  return (platform === 'x' && xLength(text) > X_LIMIT)
    || (platform === 'bluesky' && blueskyLength(text) > BLUESKY_LIMIT);
}

function build(post, member, platform, short) {
  let mention;
  if (!member) {
    mention = { text: SENATOR_PLACEHOLDER, placeholder: true };
  } else {
    mention = { ...mentionFor(member, platform), member };
    if (short && !mention.live) mention.text = shortTitle(member);
  }
  const segments = [];
  templateFor(post, platform).split(SENATOR_TOKEN).forEach((piece, i) => {
    if (i) segments.push(mention);
    if (piece) segments.push({ text: piece });
  });
  return { text: segments.map((s) => s.text).join(''), segments };
}

/**
 * Build the final post for a platform.
 * Returns { text, segments } where segments lets the page highlight the tag:
 *   [{ text: "Thank you, " }, { text: "@RonWyden", member, live: true }, ...]
 *
 * X and Bluesky posts have a length limit. Where his name is written out
 * because no account is on file for that platform, and the post would run
 * over, "Sen. Ron Wyden" is shortened to "Sen. Wyden".
 */
export function renderPost(post, member, platform) {
  const full = build(post, member, platform, false);
  if (!member || !tooLong(full.text, platform)) return full;
  return build(post, member, platform, true);
}
