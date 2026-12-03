// The order posts appear in the library.
// Pure functions only (no page access), so they can be unit tested.

/**
 * 1. One post from the featured category (for example "Share your story") is
 *    given a guaranteed spot somewhere in the first `slots` cards, picked by
 *    `spot`. Which post it is follows the shuffle, so it changes from visit to
 *    visit.
 * 2. Everything else follows `rank`, a Map of post id -> number that the page
 *    fills with random numbers once per visit. That way no post sits in the
 *    first spot for everyone, and the cards do not jump around while one person
 *    is using the page. Posts missing from `rank` keep their place in the file.
 *
 * options:
 *   featuredCategory  the category to guarantee a spot for (none if left out)
 *   slots             how many cards make up the top of the page (two rows' worth)
 *   spot              a number from 0 up to 1, set once per visit, that picks the slot
 */
export function arrangePosts(posts, rank, options = {}) {
  const key = (post, i) => (rank && rank.has(post.id) ? rank.get(post.id) : i);
  const sorted = posts
    .map((post, i) => ({ post, key: key(post, i), i }))
    .sort((a, b) => a.key - b.key || a.i - b.i)
    .map((entry) => entry.post);

  const { featuredCategory, slots = 1, spot = 0 } = options;
  const at = featuredCategory ? sorted.findIndex((post) => post.category === featuredCategory) : -1;
  if (at !== -1) {
    const [featured] = sorted.splice(at, 1);
    const room = Math.max(1, Math.min(Math.floor(slots) || 1, sorted.length + 1));
    const slot = Math.min(room - 1, Math.floor(Math.max(0, Math.min(spot, 0.999999)) * room));
    sorted.splice(slot, 0, featured);
  }
  return sorted;
}
