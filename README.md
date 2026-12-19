# WallApp

A split-flap display built with React, TypeScript and Vite. Inter is served locally through Fontsource. The controls use Lucide icons.

## Getting started

Use Node.js 22.12 or newer. Run `npm ci`, then `npm run dev` and open the URL printed by Vite. Run `npm test` for component and layout tests and `npm run build` for type checking and the production bundle.

## Editing the board

Edit [src/slides.json](src/slides.json). Each slide has a `lines` array and an optional `cite` string. Lines wrap at 30 characters and the board holds 8 rows. Longer slides automatically paginate and share the 100-second slide duration. The footer counts individual board pages.

## Controls

- Arrow keys, Page Up, Page Down or horizontal swipes change pages.
- Space pauses and resumes the countdown.
- The Random switch shuffles automatic advances without immediately repeating a slide. Manual navigation stays sequential. The switch setting is saved locally.
- The speaker button toggles mechanical clicks. Sound starts enabled and follows the browser’s autoplay policy.
- Light, dark and system change the wall and toolbar colors. The default follows the system until a preference is saved in local storage.
- Click the wall outside the board to hide or restore the controls. The progress bar stays visible and the choice is saved locally.
- The display respects the system reduced-motion preference.


## Hands-free audio on macOS

With the local server running, launch a separate Chrome profile for the display. This [Chrome autoplay flag](https://developer.chrome.com/blog/autoplay/) allows audio without interaction for every page in that browser instance. Keep the profile dedicated to the display.

```sh
open -na "Google Chrome" --args --user-data-dir="$HOME/.wallapp-chrome" --no-first-run --autoplay-policy=no-user-gesture-required --app=http://localhost:5173/app-wall-slides/
```
