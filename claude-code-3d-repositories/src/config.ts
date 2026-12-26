/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — everything you may want to change lives here
 * ─────────────────────────────────────────────────────────────
 */

/** Your X (Twitter) handle, without the @ */
export const HANDLE = "viwynx";

/**
 * 👉 PASTE THE LINK TO YOUR POST HERE
 * Example: "https://x.com/viwynx/status/1234567890123456789"
 *
 * Once set, the Like / Repost buttons target exactly this post and the
 * real post is embedded on the page. While empty, they fall back to your profile.
 */
export const POST_URL: string = "";

/** Minimum seconds a visitor must spend on X before a step can count. */
export const MIN_AWAY_SECONDS = 6;

/* ───────────── derived values (no need to edit) ───────────── */
export const PROFILE_URL = `https://x.com/${HANDLE}`;
export const AVATAR_URL = `https://unavatar.io/x/${HANDLE}`;
export const POST_ID: string = POST_URL.match(/status\/(\d{5,25})/)?.[1] ?? "";
export const POST_LINK: string = POST_ID ? POST_URL : PROFILE_URL;
export const STORAGE_KEY = "viwynx.access.v2";

export const INTENT = {
  like: POST_ID ? `https://x.com/intent/like?tweet_id=${POST_ID}` : PROFILE_URL,
  repost: POST_ID ? `https://x.com/intent/retweet?tweet_id=${POST_ID}` : PROFILE_URL,
  follow: `https://x.com/intent/follow?screen_name=${HANDLE}`,
} as const;
