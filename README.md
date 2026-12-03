# Oregon ASAP Act Post Library

A library of ready-to-share social media posts for Alzheimer's Impact Movement
advocates in Oregon. Every post tags Sen. Ron Wyden and asks him to include the
ASAP Act in the year-end package. An advocate picks a post and gets
step-by-step directions for X, Facebook, LinkedIn, Instagram or Bluesky. A
counter celebrates every share.

This is the Oregon version of the national AIM Social Post Library
(`AlzAdvocacy/ASAPsocials`). It was copied from that tool on December 3, 2026
and then narrowed to one state and one member of Congress. The two repositories
are separate, and a change in one does not reach the other.

## How it differs from the national library

| | National library | This library |
| --- | --- | --- |
| Who is tagged | The advocate's own House member, found by ZIP code | Sen. Ron Wyden, in every post |
| First step | Enter a ZIP code | None. The advocate goes straight to picking a post |
| The ask | Changes with the representative: include it, or urge a named House leader to | One ask, made directly: include the ASAP Act in the year-end package |
| Posts | 21, some shown only for cosponsors or committee members | 14, all shown to everyone |
| Wording | National | Speaks as an Oregonian, and several posts name his role on the Finance Committee |
| Bluesky | The member's name, for the advocate to tag by hand | His Bluesky handle is written into the post |
| Data files | Every member of Congress, every ZIP code, House cosponsors and committees | One small file, `data/senator.json` |

What was left out, and why:

- **The 6 committee posts.** They were written for House committee members and
  ask them to urge their Chair or Ranking Member. Sen. Wyden is the Ranking
  Member of the committee that has the Senate bill, so he is asked directly.
  One of the 6 was also a thank-you to cosponsors.
- **The thank-you post for cosponsors.** Sen. Wyden was not listed as a
  sponsor or cosponsor of the Senate ASAP Act (S. 3267) on Congress.gov when
  this was built on December 3, 2026. A thank-you would have been wrong. If he
  signs on, see "If Sen. Wyden cosponsors" below.

## Read this before launch

Stated plainly, these are the things nobody has confirmed yet:

- **The post copy is adapted, not approved.** The posts started as the general
  posts from the November 2026 social media post draft, which was itself still
  marked as a draft for review. For this library the House wording was replaced
  with a direct ask to Sen. Wyden, and Oregon framing was added ("as an
  Oregonian", "Oregon families", "Oregonians are counting on you"). Those
  additions were written when this tool was built and have not been reviewed by
  anyone. The facts and figures in the posts are unchanged from the draft.
- **The poll figures are national.** The 89%, 76%, 70% and 85% figures describe
  midterm voters across the country (Lake Research Partners and The Tarrance
  Group, November 2026, as credited on the graphics). No post claims they are
  Oregon numbers, and none should be edited to suggest that.
- **"More than 300 cosponsors" comes from the draft** and counts the House and
  Senate together. It was not recounted for this library. On December 3, 2026
  Congress.gov listed 59 cosponsors on the Senate bill.
- **Several posts name his role.** They say he is the Ranking Member of the
  Senate Finance Committee and that the Senate bill is in that committee. The
  referral is on Congress.gov (S. 3267, referred to the Committee on Finance,
  November 20, 2025). His role was confirmed by web search only: a Finance
  Committee document dated August 4, 2026 names him Ranking Member. Committee
  leadership changes when a new Congress starts in January 2027.
- **His accounts were not opened and checked.** See "The accounts the posts
  tag" below. A click on each one is worth doing before launch.
- **The Bluesky tag has not been tried on Bluesky itself.** See the Bluesky
  note under "What each platform allows".
- **The graphics are the national set.** They carry the AIM logo and national
  wording, with nothing about Oregon or Sen. Wyden on them. All 13 fit the ask.

## What an advocate does

1. **Picks a post.** The page shows who every post tags. There is no ZIP code
   to enter. A pop-up opens with the post on the left and directions on the
   right.
2. **Chooses a platform** and follows the numbered steps.
3. **Clicks "I posted it!"** The counter goes up and confetti flies.

The page says it is for advocates who live in Oregon, but it does not check.
Anyone with the link can share a post. A senator's office gives the most weight
to its own constituents, which is why several posts say "as an Oregonian". Send
the link to Oregon advocates only.

To point people in other states to the national library, put its address in
`nationalUrl` in `js/config.js`. The top of the page then shows a link. It is
empty now, so no link shows.

## What each platform allows

No social platform gives websites full control, so the tool does as much as each
one permits and writes the directions around the rest.

| | Post text | Tag | Image |
| --- | --- | --- | --- |
| **X** | Click to post: opens X with the post written | `@RonWyden`, tagged automatically | Copied to the clipboard to paste in (computer), or saved to the phone |
| **LinkedIn** | Click to post: opens LinkedIn with the post written | "Sen. Ron Wyden" is filled in; the advocate turns it into a tag | Copied to the clipboard to paste in (computer), or saved to the phone |
| **Facebook** | Copied to the clipboard to paste | "Sen. Ron Wyden" is filled in; the advocate turns it into a tag, guided to his Page | Download button |
| **Instagram** | Caption copied to the clipboard to paste | `@ronwyden`, tagged automatically | Download button |
| **Bluesky** | Click to post: opens Bluesky with the post written | `@wyden.senate.gov` is written into the post; the advocate checks that it turned into a tag | Copied to the clipboard to paste in (computer), or saved to the phone |

Things worth knowing:

- **Facebook and LinkedIn tags cannot be pre-made.** These platforms only
  create a tag when the person picks the account from the platform's own list
  while typing. The tool fills in his name and the directions walk the advocate
  through tagging.
- **No LinkedIn profile is on file for him.** The directions tell the advocate
  to pick the profile that shows the Senate office, and to leave the name as
  plain text if none comes up. Add one as `li` in `data/senator.json` if you
  have it.
- **Bluesky is new in this version and is the least proven part.** The national
  library has no Bluesky accounts on file, so it writes the member's name. Here
  the post carries `@wyden.senate.gov`. Bluesky's app turns a handle typed in a
  post into a tag when the post is published, but that was not tried on Bluesky
  itself when this was built. The last Bluesky step tells the advocate to check
  that the tag shows in blue, and how to fix it if it does not. To go back to
  the national behavior, set `bsky` to `null` in `data/senator.json`. The post
  then carries his name and the directions walk the advocate through tagging by
  hand.
- **LinkedIn's click-to-post link is not documented by LinkedIn.** It works
  today, but LinkedIn could change it without notice. A "Copy post text" backup
  is always one click away under "Need a hand?".
- **No platform lets a website attach an image.** On a computer the tool copies
  the image so it can be pasted straight into X, LinkedIn or Bluesky. A
  download button is always offered.
- **Bluesky posts are limited to 300 characters and X posts to 280.** A post
  with a shorter X version uses that version on Bluesky too. The automated
  checks fail if any post runs over either limit.

## The accounts the posts tag

They are set in `data/senator.json`:

| Platform | Account | Where it came from |
| --- | --- | --- |
| X | `@RonWyden` | The national library's member data (public congress-legislators data, cross-checked against Quorum on November 30, 2026) |
| Facebook | `facebook.com/senatorronwyden` | Same |
| Instagram | `@ronwyden` | Same |
| Bluesky | `@wyden.senate.gov` | A web search on December 3, 2026 found it listed on wyden.senate.gov |
| LinkedIn | none on file | |

How much to trust them:

- None of these was opened on its platform when this was built. His website
  and the platforms could not be reached from where the tool was built, and a
  web search did not confirm the Facebook Page or the Instagram account either
  way.
- The national data was checked against Quorum, not against the platforms.
  Quorum often lists several accounts per member (office, campaign, personal),
  and the office account was chosen by its name.
- The Bluesky handle is his Senate website address. Bluesky only gives out a
  handle like that to whoever controls the website, so if the account exists it
  is his office's. That it exists rests on the web search alone.

To change an account, edit `data/senator.json` and update `asOf`. Use `null`
for an account that should not be tagged, and his name is written out as plain
text on that platform.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. Nothing to install.

```bash
npm start
```

Then open http://localhost:8080. This serves the tool and the shared counter
together.

The tool itself is plain HTML, CSS and JavaScript with no build step, so it can
also be hosted as static files (for example on GitHub Pages). On a static host
the counter needs somewhere to live: see "The counter".

## Add or change posts

Edit `data/posts.json`. Each post looks like this:

```json
{
  "id": "or-winter-ask",
  "category": "Take action",
  "title": "Ask Sen. Wyden to act",
  "text": "Oregon families are counting on Congress. {{senator}}, please include the #ASAPAct in the year-end package.",
  "textByPlatform": { "x": "Optional shorter wording for X. {{senator}}, please include the #ASAPAct in the year-end package." },
  "image": "assets/posts/or-winter-ask.png",
  "imageAlt": "Short description of the graphic"
}
```

- `{{senator}}` is where the tag goes. It becomes his handle on X, Instagram
  and Bluesky, and "Sen. Ron Wyden" on Facebook and LinkedIn. Every post needs
  it at least once.
- `id` must be unique and should never change after launch, because counts are
  stored under it. The ids here start with `or-` so they can never be confused
  with the national library's.
- `image` is optional. A square 1080 x 1080 PNG works on every platform.
  A post with no image asks the advocate to add a photo of their own: on its
  card, in its preview, and as a step in the directions.
- **On X, do not start a post with `{{senator}}`.** A post that begins with a
  tag is treated like a reply and reaches fewer people.
- Keep X posts short. The pop-up shows a running count and warns when a post is
  too long.

`npm test` checks every post in the file: that it tags him on every platform,
names the year-end package, carries #ASAPAct, fits X and Bluesky, does not open
with the tag, and has no wording left over from the House ask. A new post that
makes a different ask on purpose will fail that check until the check is
changed in `tests/lib.test.js`.

### If Sen. Wyden cosponsors

Add a thank-you post to `data/posts.json`. The national library's wording was:
"Thank you, {{members}}, for cosponsoring the #ASAPAct. Now let's get it across
the finish line. Please push to include it in the year-end package." Write
`{{senator}}` in place of `{{members}}`. Its graphic,
`asap-thank-cosponsor.png`, is in the national repository's `assets/posts/`
folder and was not copied here.

## The order of the posts

The order of the posts in `posts.json` does not decide the order on the page.

- **The posts are shuffled once per visit.** Each advocate gets a different
  order, so the same few posts are not the ones everybody picks. The order
  holds still while one person uses the page, including when they filter, and
  changes the next time the page is loaded.
- **One "Share your story" post is always near the top.** It lands somewhere in
  the first 2 rows of cards (the first 6 on a computer, the first 2 on a
  phone). Which story post it is, and which spot it takes, change from visit to
  visit. The category and the number of rows are set by `featuredCategory` and
  `featuredRows` in `js/config.js`.

The rule lives in `arrangePosts` in `js/lib/order.js`.

## Links you can use in emails

- `#post=or-asap-gap` opens one post directly, for example
  `https://your-site/#post=or-asap-gap`.
- The national library's `?zip=` link is not used here. There is no ZIP code
  step, and a `?zip=` left in a link is ignored.

## The counter

The counter shows how many times each post has been shared. Wording and emoji
are always celebratory: a post with no shares yet says "Be the first to share
this" with a seedling. The rules live in `js/lib/celebrate.js`.

This library keeps its own counts. Nothing is shared with the national
library's counter, and the national library's post ids are refused here.

Where counts are stored is set by `counterUrl` in `js/config.js`:

| Option | Use when | Status |
| --- | --- | --- |
| `server/server.js` (default) | The tool is hosted somewhere that can run Node | Tested |
| Google Sheet via Apps Script (`backend/google-apps-script/`) | The tool is on a static host such as GitHub Pages | Written, not yet run against a live Sheet |

If the counter cannot be reached, the tool keeps working and counts are kept in
each visitor's own browser. The wording changes to match ("You shared this"
instead of "Shared 12 times"), so advocates are never shown a number that
claims to be a group total when it is not. **On GitHub Pages with the default
settings, that is what every advocate will see**, because Pages cannot run the
Node server. Set up the Google Sheet option, or host the tool where Node runs,
if you want a shared count.

If you use the Google Sheet option, give this library its own Sheet and its own
web app address. Do not reuse the national library's.

How much to trust the numbers:

- A share is counted when an advocate clicks "I posted it!". The tool cannot see
  whether a post was actually published.
- The button switches on only after the advocate starts the steps, and each
  browser counts once per post per platform. Someone determined could still
  inflate the count by clearing their browser data or calling the counter
  directly. The Node server limits each address to 30 shares per 10 minutes.
- Some advocates will post and never come back to click, so real shares can
  also be higher than the count.
- The count is not limited to Oregon. Anyone who opens the page can add to it.

Read the counter as an engagement signal, not an audited figure, and do not
report it as a number of Oregon constituents who posted. For a staff view with
a breakdown by platform, open `/api/counter?detail` on the Node server, or look
at the Google Sheet.

## Branding

- Colors, type scale, buttons, cards and other components come from the AIM
  design system. `css/aim-tokens.css` and `css/aim-components.css` are copied
  from it and should not be edited by hand.
- The AIM logos and the purple pattern come from the design system's assets.
- **The brand typeface is not in this repository.** Houschka Alt Pro is a
  commercial font and this repository is public, so the font files are left out
  on purpose. Without them the page uses Arial, the brand's approved digital
  fallback. See `assets/fonts/README.md` to switch the typeface on.
- **Emoji are an intentional exception.** The design system says no emoji. They
  are used here only in the share counter and the thank-you celebration, the
  same as in the national library.

## Privacy

The page does not ask for a name, an address or a ZIP code. The advocate's
browser remembers which posts they have shared, so each one is counted once.
The counter receives only a post id and a platform name. Those records are kept
under different names from the national library's, so the two tools stay
separate even when both are hosted on the same website address.

## Tests

```bash
npm test
```

Checks the tagging rules, the directions for every platform and device, the
counter wording, the order of the posts, and every post in `data/posts.json`.

```bash
npm run test:e2e
```

Walks through the whole tool in a real browser. Needs
[Playwright](https://playwright.dev), which this project does not install.

Both passed when this version was built on December 3, 2026. They check that
the tool builds the right text and links. They do not post anything, so they
cannot show how X, Facebook, LinkedIn, Instagram or Bluesky treat a post once
it arrives.

## Where things are

```
index.html                      the page
css/app.css                     layout and tool styles
css/aim-*.css                   AIM design system (copied in)
js/config.js                    settings
js/app.js                       page behavior
js/counter.js                   talks to the counter
js/lib/posttext.js              fills the tag into posts
js/lib/order.js                 the order of the posts on the page
js/lib/platforms.js             share links and step-by-step directions
js/lib/celebrate.js             counter wording, emoji and milestones
data/posts.json                 the posts
data/senator.json               who the posts tag, and on which accounts
assets/                         logos, pattern, post graphics
server/server.js                serves the tool and the counter
backend/google-apps-script/     counter in a Google Sheet (alternative)
tests/                          automated checks
```
