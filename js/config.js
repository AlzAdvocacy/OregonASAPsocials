// Settings for the tool. Edit these values; no other code needs to change.
// Who the posts tag is set in data/senator.json, and the posts are in data/posts.json.

export const CONFIG = {
  // Where the shared post counter lives.
  //   'api/counter'  the small server in /server (npm start) or any host that runs it
  //   a full address a Google Apps Script web app address (see /backend/google-apps-script)
  // If this address cannot be reached, the tool still works: counts are then kept
  // in each visitor's own browser only and are NOT shared between advocates.
  counterUrl: 'api/counter',

  // How long to wait for the counter before carrying on without it (milliseconds).
  counterTimeout: 5000,

  // One post from this category always shows near the top of the library, in
  // the first featuredRows rows of cards. Set featuredCategory to '' to switch this off.
  featuredCategory: 'Share your story',
  featuredRows: 2,

  // The address of the national library, for advocates who do not live in
  // Oregon. When it is filled in, the top of the page links to it. Left empty,
  // the page shows no link.
  nationalUrl: '',
};
