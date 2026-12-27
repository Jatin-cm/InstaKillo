# InstaKillo

[Open the app](https://jatin-cm.github.io/InstaKillo/) · [Media credits](CREDITS.md)

A mobile-first short-video app for a small circle of friends. The first seven silent travel clips are examples. The app is independent and uses no Instagram credentials, API, overlays or accounts.

## Install InstaKillo

Open [Install InstaKillo](https://jatin-cm.github.io/InstaKillo/#install) or choose **Install app** from the desktop sidebar, phone logo menu or your profile. Confirm the browser prompt. On iPhone and iPad, open the page in Safari and use Share → Add to Home Screen. Use the browser where you set up your profile. Some devices give installed apps separate website storage.

The web app opens in a standalone window. Its service worker is scoped to this project and supplies a connection notice on offline launches. It does not cache media or messages. The feed needs internet access.

## Try it with a friend

1. Open Profile → Set up. Pick a display name. Keep using the same browser and site data. This version has no password or recovery flow.
2. Open Friends (on phones, tap the logo first). Send a link via Invite or Copy link. Your friend creates their profile and taps Request. Reopen Friends and accept. A friend can see your existing and future posts until removed.
3. Tap + to post a video reel or a photo/video story up to 12 MB. MP4 with H.264 and AAC works best. Stories leave the feed after 24 hours. Expired media is purged on the next upload.
4. Use the paper plane to send a reel and optional note to a friend. They can open Messages to refresh their inbox. Private reels only open for the creator or the creator’s accepted friends. Comments and like totals are scoped to your circle.
5. Swipe vertically or use the arrow keys, tap to pause and double tap to like. Saved and followed collections are stored in this browser. Tap the speaker to enable sound on a video with audio.

## Deployment

The main branch root is a static GitHub Pages site. The API is a separate Cloudflare Worker with a D1 binding named DB. The API creates its tables and indexes automatically. Changes to worker.mjs require a separate deployment through Cloudflare. For another deployment set the allowed origin in the worker, the API address in app.js and the connect-src policy in index.html. Never put Cloudflare or GitHub credentials in the frontend.

Run the local integration checks with Node 24 using `node test/check.mjs`. This uses an in-memory SQLite adapter. It creates three temporary accounts and uses only bundled example media. Setting the API environment variable runs the checks against that instance and removes those temporary profiles.

## Limits

This is a small pilot. Device authentication uses a random browser token. Use a trusted browser and avoid private browsing. GitHub Pages projects under the same hostname share browser storage, so keep other projects on the origin trusted. Private posts are access-controlled by the Worker and are not end-to-end encrypted. Avoid sensitive uploads. Friends can save copies. Remove posts through More, and remove a profile under Profile. Video files are stored in chunks in D1. Storage is limited to around 60 MB per profile and 280 MB overall before encoding. There is no production moderation, automatic transcoding or push notification service.
