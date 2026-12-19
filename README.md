# WallApp

A split-flap display built with React, TypeScript and Vite. Inter is served locally through Fontsource. The controls use Lucide icons.

## Getting started

Use Node.js 22.12 or newer. Run `npm ci`, then `npm run dev` and open the URL printed by Vite. Run `npm test` for component and layout tests and `npm run build` for type checking and the production bundle.

## Editing the board

Edit [src/slides.json](src/slides.json). Each slide has a `lines` array and an optional `cite` string. Lines wrap at 30 characters and the board holds 8 rows. Longer slides automatically paginate and share the 100-second slide duration. The footer counts individual board pages.

## Controls

- Arrow keys, Page Up, Page Down or horizontal swipes change pages.
- Space pauses and resumes the countdown.
- R or Random jumps to a different slide and resets its countdown.
- M or the speaker button toggles mechanical clicks. Sound starts enabled. If the browser blocks audio, use Play with sound to replay the current slide with clicks.
- Light, dark and system change the wall and toolbar colors. The default follows the system until a preference is saved in local storage.
- Click the wall outside the board to hide or restore the controls. The progress bar stays visible and the choice is saved locally.
- The display respects the system reduced-motion preference.
