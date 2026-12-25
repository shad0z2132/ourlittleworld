# The Little World of Gabriel & Paula

A Romanian Christmas storybook with a photo collage, a sealed envelope, five heart ornaments, interactive memories, a calendar counter, three cats, 365 editable notes, fifteen letters, a personal letter, an optional voice chapter, shared adventures and a closing dedication. The relationship begins on 4 July 2021 at 00:00 in Europe/Bucharest. Midnight is an editable default.

## On Gabriel’s computer

Use Node 24 and npm. Run `npm ci` on a fresh checkout. Run `npm run build` then `npm run demo`. Keep that terminal open. To develop instead, run `npm run dev`. Use port 3000.

Open `.private/start.html` in a browser to enter the personal preview on this computer. The local file posts a random secret to the loopback server and redirects to the album. Never share this file, .env.local, .private, tmp, any ZIP backup or test output. The workspace is under OneDrive so check the folder’s sync and sharing settings. Anyone with file access can read the originals. The private entry file and key are unique to this workspace and excluded from Git. If they are lost, restore both together from a private backup.

The plain address http://127.0.0.1:3000 in a separate clean browser session opens the sample version with cartoon cats. Only run the local demo on a trusted computer. Its sample text is bundled with the app. Demo edits use browser local storage. Use test media only for local uploads. A full browser store can prevent saving. The private photos themselves are served by a cookie-checked route. Do not tunnel this server to the internet.

See [content](CONTENT.md), [deployment](DEPLOYMENT.md), [NFC](NFC.md) and [visual references](CHARACTERS.md).

## Verification

Run `npm run lint`, `npm run check` and `npm run build`. `npm test` runs installed Chrome in headless mode and starts its own temporary server on loopback port 3219. Layout screenshots are off by default. Keep any local test output private. Tests edit only their own browser context. Verify hosted authentication, both accounts, uploads and audio with your own services before gifting. Check an actual iPhone for playback permissions, safe areas and NFC.

Next.js App Router, TypeScript, Tailwind, Motion, GSAP ScrollTrigger, Luxon, Supabase, QRCode and local Fontsource packages. Font licenses ship with the dependencies.

## Reading the book

Phones show one page at a time. Swipe sideways on the paper or use the buttons at the bottom. On a longer page, scroll the paper vertically or tap the down arrow. The bookmark saves the chapter and the page within it. Larger screens show facing pages with chapter tabs and support the left and right arrow keys.

The tree button on the cover opens the five heart ornaments. Tap each to light it and reveal a memory. You can also find the tree in the contents menu or on the last page. The sun and moon switch between two bindings. The choice stays in this browser.

In the private album, tap a print on the table or cover to open that photo. Album opens the whole collection. Swipe, use the arrow keys or start a slideshow. In “Unește stelele”, tap each bright star or trace the path to reveal a photo. In the garden, blue lights mark discoveries. The random button draws from unread reasons until all have been opened.

